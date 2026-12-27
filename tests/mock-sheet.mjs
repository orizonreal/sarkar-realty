// Stands in for Google during tests. It runs the real google-sheet/Code.gs against a small copy of Google's
// services, and answers like a web app does: a redirect first, then the JSON at a second address.
// The lead's name can ask for a failure instead.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import vm from "node:vm";

export const SECRET = "test-secret-for-the-mock-sheet";
const PORT = 4010;

class Sheet {
  rows = [];
  getLastRow = () => this.rows.length;
  getMaxRows = () => 1000;
  setFrozenRows() {}
  getRange(row, col, _rows, width) {
    const range = {
      // Like Sheets: an apostrophe marks text, and =, + or - at the start makes a formula.
      setValues: ([values]) => {
        this.rows[row - 1] = values.map((v) => {
          const s = String(v);
          if (s.startsWith("'")) return { text: s.slice(1) };
          return /^[=+\-@]/.test(s) ? { text: "#FORMULA", formula: s } : { text: s };
        });
        return range;
      },
      setFontWeight: () => range,
      getDisplayValues: () => [this.rows[row - 1].slice(col - 1, col - 1 + width).map((c) => c.text)],
    };
    return range;
  }
}
const sheets = new Map();
const emails = [];
const book = {
  getSheetByName: (n) => sheets.get(n) ?? null,
  insertSheet: (n) => sheets.set(n, new Sheet()).get(n),
  getUrl: () => "https://docs.google.com/spreadsheets/d/mock",
};
const stored = new Map();
let locked = false;
let lastName = "";
const google = {
  console: { log() {}, error() {} },
  SpreadsheetApp: { getActiveSpreadsheet: () => book, flush() {} },
  LockService: {
    getScriptLock: () => ({
      waitLock() {
        if (locked) throw new Error("locked");
        if (lastName.includes("FailSave")) throw new Error("sheet unavailable");
        locked = true;
      },
      releaseLock: () => (locked = false),
    }),
  },
  MailApp: {
    sendEmail: (mail) => {
      if (mail.body.includes("MailDown")) throw new Error("mail quota");
      emails.push(mail);
    },
  },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => stored.get(key) ?? null, setProperty: (key, value) => stored.set(key, value) }) },
  Utilities: { formatDate: (d) => d.toISOString().slice(0, 19).replace("T", " ") },
  ContentService: {
    MimeType: { JSON: "application/json" },
    createTextOutput: (text) => ({ text, type: "text/plain", setMimeType(type) { this.type = type; return this; } }),
  },
};
const code = readFileSync(new URL("../google-sheet/Code.gs", import.meta.url), "utf8")
  .replace("PASTE-YOUR-SECRET-HERE", SECRET)
  .replace("PASTE-YOUR-EMAIL-HERE", "alerts@example.test");
vm.createContext(google);
vm.runInContext(code, google);

const table = () => {
  const [head, ...rows] = sheets.get("Leads")?.rows ?? [[]];
  return rows.map((r) => Object.fromEntries(r.map((c, i) => [head[i].text, c.text])));
};
const answers = new Map();
let n = 0;

createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (req.method === "GET") {
    const json = (data) => res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(data));
    if (url.pathname === "/echo") {
      const a = answers.get(url.searchParams.get("k"));
      return a ? res.writeHead(200, { "Content-Type": a.type }).end(a.text) : res.writeHead(404).end();
    }
    if (url.pathname === "/emails") return json(emails);
    if (url.pathname === "/formulas") return json((sheets.get("Leads")?.rows ?? []).flat().filter((c) => c.formula));
    if (url.pathname === "/test-setup") {
      google.testSetup();
      return json(table().at(-1));
    }
    return json(table());
  }
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    let lead = {};
    try {
      lead = JSON.parse(body);
    } catch {}
    lastName = String(lead.name ?? "");
    const say = (status, type, text) => res.writeHead(status, { "Content-Type": type }).end(text);
    if (lastName.includes("Fail500")) return say(500, "text/plain", "no");
    if (lastName.includes("FailHtml")) return say(200, "text/html", "<h1>Script function not found</h1>");
    if (lastName.includes("FailText")) return say(200, "text/plain", "OK");
    if (lastName.includes("FailNoId")) return say(200, "application/json", '{"ok":true}');
    if (lastName.includes("FailOtherId")) return say(200, "application/json", '{"ok":true,"id":"someone-else"}');
    const out = google.doPost({ postData: { contents: body } });
    const key = String(++n);
    answers.set(key, out);
    res.writeHead(302, { Location: `http://127.0.0.1:${PORT}/echo?k=${key}` }).end();
  });
}).listen(PORT, "127.0.0.1", () => console.log(`mock Google Sheet on ${PORT}`));
