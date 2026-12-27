/* File-backed storage with the same getItem/setItem shape as localStorage,
 * so the midterm logic in portal.js works unchanged on the server. */
const fs = require("node:fs");
const path = require("node:path");

module.exports = function fileStorage(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const file = (key) => path.join(dir, key + ".json");
  return {
    getItem(key) {
      try {
        return fs.readFileSync(file(key), "utf8");
      } catch (e) {
        if (e.code === "ENOENT") return null;
        throw e;
      }
    },
    setItem(key, value) {
      // write then rename, so a crash never leaves a half-written file
      fs.writeFileSync(file(key) + ".tmp", value);
      fs.renameSync(file(key) + ".tmp", file(key));
    }
  };
};
