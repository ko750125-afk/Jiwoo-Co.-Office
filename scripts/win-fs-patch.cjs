// Normalizes Windows ExFAT readlink EISDIR error to EINVAL so Webpack/Next.js enhanced-resolve treats regular files properly.
// No-op on Linux (Vercel build containers).
if (process.platform === "win32") {
  const fs = require("fs");

  const origReadlink = fs.readlink;
  fs.readlink = function (path, options, callback) {
    if (typeof options === "function") {
      callback = options;
      options = undefined;
    }
    const wrapped = function (err, linkString) {
      if (err && err.code === "EISDIR") {
        err.code = "EINVAL";
      }
      if (callback) callback(err, linkString);
    };
    return options !== undefined
      ? origReadlink.call(fs, path, options, wrapped)
      : origReadlink.call(fs, path, wrapped);
  };

  const origReadlinkSync = fs.readlinkSync;
  fs.readlinkSync = function (path, options) {
    try {
      return origReadlinkSync.call(fs, path, options);
    } catch (err) {
      if (err && err.code === "EISDIR") {
        err.code = "EINVAL";
      }
      throw err;
    }
  };

  if (fs.promises && fs.promises.readlink) {
    const origPromisesReadlink = fs.promises.readlink;
    fs.promises.readlink = async function (path, options) {
      try {
        return await origPromisesReadlink.call(fs.promises, path, options);
      } catch (err) {
        if (err && err.code === "EISDIR") {
          err.code = "EINVAL";
        }
        throw err;
      }
    };
  }
}
