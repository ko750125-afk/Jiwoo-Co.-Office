const path = require("path");
const patchPath = path.resolve(__dirname, "win-fs-patch.cjs").replace(/\\/g, "/");
require(patchPath);

const requireFlag = `--require "${patchPath}"`;
if (!process.env.NODE_OPTIONS || !process.env.NODE_OPTIONS.includes("win-fs-patch.cjs")) {
  process.env.NODE_OPTIONS = process.env.NODE_OPTIONS
    ? `${process.env.NODE_OPTIONS} ${requireFlag}`
    : requireFlag;
}

require("../node_modules/next/dist/bin/next");
