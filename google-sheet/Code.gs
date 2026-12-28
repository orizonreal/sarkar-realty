/**
 * Sarkar Realty: saves website enquiries to this Google Sheet and emails an alert.
 * Setup steps are in SETUP.md. Change the two lines below, and nothing else.
 */
const SECRET = "PASTE-YOUR-SECRET-HERE"; // The same value as LEAD_WEBHOOK_SECRET on the website
const ALERT_EMAIL = "PASTE-YOUR-EMAIL-HERE"; // New enquiry alerts go to this address

const SHEET_NAME = "Leads";
const COLUMNS = [
  ["Date and time (India)", "receivedAt"],
  ["Name", "name"],
  ["Mobile", "mobile"],
  ["Need", "need"],
  ["Project or area", "project"],
  ["Home size", "homeSize"],
  ["Budget", "budget"],
  ["Visit date", "visitDate"],
  ["Visit time", "visitTime"],
  ["Message", "message"],
  ["Source", "source"],
  ["Page", "page"],
  ["Consent", "consent"],
  ["Status", "status"],
  ["Property type", "propertyType"],
  ["Property size", "propertySize"],
  ["Expected price", "expectedPrice"],
  ["Property status", "propertyStatus"],
  ["Looking for", "lookingFor"],
  ["Area", "area"],
];
/** The IDs of the last enquiries are remembered here, so that a double tap or a second try never adds a second row. */
const RECENT = "recentEnquiryIds";
const RECENT_MOST = 200;

/** The website calls this for every enquiry. */
function doPost(e) {
  let lead;
  try {
    lead = JSON.parse(e.postData.contents);
  } catch (error) {
    return answer({ ok: false, reason: "format" });
  }
  if (!secretIsSet() || !lead || lead.secret !== SECRET) return answer({ ok: false, reason: "secret" });
  if (!lead.id || !lead.name || !lead.mobile) return answer({ ok: false, reason: "incomplete" });

  let isNew;
  try {
    isNew = saveLead(lead);
  } catch (error) {
    console.error("Enquiry not saved: " + error.message);
    return answer({ ok: false, reason: "not-saved" });
  }
  // The row is safe by now. A problem with the email must not turn a saved enquiry into a failure.
  try {
    if (isNew) sendAlert(lead);
  } catch (error) {
    console.error("Enquiry saved, but the email alert failed: " + error.message);
  }
  return answer({ ok: true, id: lead.id });
}

/** Opening the web app address in a browser shows this line. It gives nothing away. */
function doGet() {
  return ContentService.createTextOutput("The enquiry script is running.");
}

/** Run this once from the editor. It asks for permission, adds a test row and sends a test email. */
function testSetup() {
  if (!secretIsSet()) throw new Error("Set SECRET at the top of the script first. Use at least 20 characters.");
  if (!emailIsSet()) throw new Error("Set ALERT_EMAIL at the top of the script first.");
  const lead = {
    id: "test-" + Date.now(),
    receivedAt: Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss"),
    name: "=1+1 (test row, please delete)",
    mobile: "+910000000000",
    need: "Call back",
    project: "Test",
    message: "This is a test.",
    source: "Test",
    page: "/",
    consent: "Yes",
    status: "New",
  };
  const headings = leadSheet().getRange(1, 1, 1, COLUMNS.length).getDisplayValues()[0];
  if (COLUMNS.some(([title], i) => headings[i] !== title)) throw new Error('The tab "' + SHEET_NAME + '" has other headings. Rename that tab, then run this again and a new one is made.');
  saveLead(lead);
  if (saveLead(lead)) throw new Error("The same enquiry was saved twice. Do not go live yet.");
  sendAlert(lead);
  console.log("All good. A test row is in the " + SHEET_NAME + " tab and a test email is on its way to " + ALERT_EMAIL);
}

/**
 * Adds one row, then reads it back. Throws unless the row is really there, exactly as it was sent.
 * Returns false when this enquiry was saved before, so nothing was added.
 */
function saveLead(lead) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two enquiries at the same moment take turns
  try {
    const store = PropertiesService.getScriptProperties();
    const recent = JSON.parse(store.getProperty(RECENT) || "[]");
    if (recent.includes(lead.id)) return false;
    const sheet = leadSheet();
    const row = sheet.getLastRow() + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);
    const cells = sheet.getRange(row, 1, 1, COLUMNS.length);
    cells.setValues([COLUMNS.map(([, key]) => asPlainText(lead[key]))]);
    SpreadsheetApp.flush();
    const saved = cells.getDisplayValues()[0];
    if (["receivedAt", "name", "mobile"].some((key) => plain(saved[COLUMNS.findIndex(([, k]) => k === key)]) !== plain(asPlainText(lead[key])))) throw new Error("the row could not be read back");
    // Each ID is short. 200 of them stay below the size Google allows for one stored value.
    store.setProperty(RECENT, JSON.stringify([String(lead.id).slice(0, 40), ...recent].slice(0, RECENT_MOST)));
    return true;
  } finally {
    lock.releaseLock();
  }
}

/**
 * A leading apostrophe tells Google Sheets "this is text". It is not shown in the cell.
 * Without it, text starting with =, +, - or @ could run as a formula, and +91 numbers would break.
 */
function asPlainText(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return text === "" ? "" : "'" + text;
}

const plain = (value) => String(value).replace(/^'/, "");

function leadSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS.map(([title]) => title)]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sendAlert(lead) {
  if (!emailIsSet()) return;
  const lines = COLUMNS.filter(([, key]) => lead[key]).map(([title, key]) => title + ": " + lead[key]);
  MailApp.sendEmail({
    to: ALERT_EMAIL,
    subject: ("New enquiry: " + [lead.need, lead.project].filter(Boolean).join(", ")).replace(/\s+/g, " ").slice(0, 150),
    body: lines.join("\n") + "\n\nOpen the sheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  });
}

const secretIsSet = () => SECRET.length >= 20 && !SECRET.startsWith("PASTE-");
const emailIsSet = () => ALERT_EMAIL.includes("@");
const answer = (result) => ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
