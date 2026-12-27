const test = require("node:test");
const assert = require("node:assert");
const Portal = require("../portal.js");

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const fileStorage = require("../storage.js");

// Each test gets its own temporary folder, never the portal's real DATA_DIR
function tempStorage(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portal-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return fileStorage(dir);
}

const VALID = {
  name: "Ali Khan",
  reg_no: "FA22-BCS-001",
  title: "DevOps Assignment 1",
  url: "https://github.com/ali/devops-assignment"
};

test("valid submission is saved and appears in the submission list", (t) => {
  const store = Portal.createStore(tempStorage(t));
  const result = store.add(VALID);
  assert.strictEqual(result.ok, true);
  const items = store.list();
  assert.strictEqual(items.length, 1);
  assert.strictEqual(items[0].reg_no, "FA22-BCS-001");
  assert.strictEqual(items[0].title, "DevOps Assignment 1");
});

test("missing registration number is rejected with a message and not saved", (t) => {
  const store = Portal.createStore(tempStorage(t));
  const result = store.add({ ...VALID, reg_no: "" });
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.errors.reg_no, "Registration number is required.");
  assert.strictEqual(store.list().length, 0);
});

test("invalid submission URL is rejected with a message and not saved", (t) => {
  const store = Portal.createStore(tempStorage(t));
  const result = store.add({ ...VALID, url: "not-a-valid-url" });
  assert.strictEqual(result.ok, false);
  assert.match(result.errors.url, /invalid/i);
  assert.strictEqual(store.list().length, 0);
});
