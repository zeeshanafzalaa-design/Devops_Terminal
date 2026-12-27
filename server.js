const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const Portal = require("./portal.js");
const fileStorage = require("./storage.js");

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const store = Portal.createStore(fileStorage(DATA_DIR));

const PAGES = {
  "/": ["index.html", "text/html"],
  "/index.html": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/script.js": ["script.js", "text/javascript"]
};

function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "Content-Type": type + "; charset=utf-8" });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
}

function handle(req, res) {
  const url = req.url.split("?")[0];

  if (req.method === "GET" && PAGES[url]) {
    const [file, type] = PAGES[url];
    return send(res, 200, fs.readFileSync(path.join(__dirname, file)), type);
  }
  if (req.method === "GET" && url === "/health") {
    store.list();
    return send(res, 200, { status: "ok" });
  }
  if (req.method === "GET" && url === "/api/submissions") {
    return send(res, 200, store.list());
  }
  if (req.method === "DELETE" && url.startsWith("/api/submissions/")) {
    store.remove(url.slice("/api/submissions/".length));
    return send(res, 200, { ok: true });
  }
  if (req.method === "POST" && url === "/api/submissions") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10000) req.destroy();
    });
    req.on("end", () => {
      try {
        const input = JSON.parse(body);
        const data = {};
        for (const key of ["name", "reg_no", "title", "url"]) data[key] = String(input[key] || "");
        const result = store.add(data);
        send(res, result.ok ? 201 : 400, result);
      } catch (e) {
        send(res, 400, { ok: false, errors: {} });
      }
    });
    return;
  }
  send(res, 404, { error: "Not found" });
}

http.createServer(handle).listen(PORT, "0.0.0.0", () => {
  console.log(`Portal listening on port ${PORT}, data in ${DATA_DIR}`);
});
