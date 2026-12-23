/**
 * Sarkar Realty: saves website enquiries to this Google Sheet and emails an alert.
 * Setup steps are in SETUP.md. Change the two lines below, and nothing else.
 */
const SECRET = "PASTE-YOUR-SECRET-HERE"; // The same value as LEAD_WEBHOOK_SECRET on the website
const ALERT_EMAIL = "PASTE-YOUR-EMAIL-HERE"; // New enquiry alerts go to this address

const SHEET_NAME = "Enquiries";
const COLUMNS = [
  ["Date and time (IST)", "receivedAt"],
  ["Name", "name"],
  ["Mobile", "mobile"],
  ["Project or area", "project"],
  ["Budget", "budget"],
  ["Visit date", "visitDate"],
  ["Visit time", "visitTime"],
  ["Page", "page"],
  ["Form", "form"],
  ["UTM source", "utm_source"],
  ["UTM medium", "utm_medium"],
  ["UTM campaign", "utm_campaign"],
  ["UTM term", "utm_term"],
  ["UTM content", "utm_content"],
  ["Enquiry ID", "id"],
];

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

  try {
    saveLead(lead);
  } catch (error) {
    console.error("Enquiry not saved: " + error.message);
    return answer({ ok: false, reason: "not-saved" });
  }
  // The row is safe by now. A problem with the email must not turn a saved enquiry into a failure.
  try {
    sendAlert(lead);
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
    project: "Test",
    budget: "Not sure yet",
    form: "test",
    page: "/",
  };
  const saved = saveLead(lead);
  if (saved[1] !== lead.name || saved[2] !== lead.mobile) throw new Error("The test row was not stored as plain text. Do not go live yet.");
  sendAlert(lead);
  console.log("All good. A test row is in the sheet and a test email is on its way to " + ALERT_EMAIL);
}

/** Adds one row, then reads it back. Throws unless the row is really there. */
function saveLead(lead) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two enquiries at the same moment take turns
  try {
    const sheet = leadSheet();
    const row = sheet.getLastRow() + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);
    const cells = sheet.getRange(row, 1, 1, COLUMNS.length);
    cells.setValues([COLUMNS.map(([, key]) => asPlainText(lead[key]))]);
    SpreadsheetApp.flush();
    const saved = cells.getDisplayValues()[0];
    if (saved[COLUMNS.length - 1].replace(/^'/, "") !== String(lead.id)) throw new Error("the row could not be read back");
    return saved;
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
    subject: ("New enquiry: " + lead.project).replace(/\s+/g, " ").slice(0, 150),
    body: lines.join("\n") + "\n\nOpen the sheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  });
}

const secretIsSet = () => SECRET.length >= 20 && !SECRET.startsWith("PASTE-");
const emailIsSet = () => ALERT_EMAIL.includes("@");
const answer = (result) => ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
