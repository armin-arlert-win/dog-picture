import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Balloon Beagle — Cutest Dog Picture Showdown.
// The entry image lives next to this file; the program only copies it
// to the output directory, so every run is byte-identical.

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "dog.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destPath = join(outDir, "entry.png");

const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;

const bytes = readFileSync(sourcePath);
if (bytes.length > MAX_BYTES) {
  throw new Error(`dog.png is ${bytes.length} bytes, over the 1 MiB limit`);
}
if (
  bytes[0] !== 0x89 ||
  bytes[1] !== 0x50 ||
  bytes[2] !== 0x4e ||
  bytes[3] !== 0x47 ||
  bytes[12] !== 0x49 ||
  bytes[13] !== 0x48 ||
  bytes[14] !== 0x44 ||
  bytes[15] !== 0x52
) {
  throw new Error("dog.png is not a PNG file (bad magic bytes or IHDR)");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(`dog.png is ${width}x${height}, over the 1024x1024 limit`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(sourcePath, destPath);

const written = statSync(destPath);
if (written.size !== bytes.length) {
  throw new Error("entry.png was not written completely");
}
console.log(`Wrote ${destPath} (${width}x${height}, ${written.size} bytes)`);
