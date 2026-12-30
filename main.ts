// CSV column count: for each LF-terminated line, output the field count.
// Plain JavaScript in a .ts file (Node 22), no imports beyond node:fs/node:path.
//
// Scanner (faithful to spec): a double-quote toggles the in-quote flag,
// except a double-quote immediately followed by another while inside quotes
// consumes both as a literal and the flag stays on. A comma while the flag
// is off is a field boundary; count = boundaries + 1; empty line = 1.
// The flag resets each line. Scanning is byte-wise over the Buffer, so
// UTF-8 content is never decoded (comma/quote/LF cannot appear inside a
// multi-byte UTF-8 sequence).
const fs = require("node:fs");
const path = require("node:path");

function resolvePaths() {
  if (process.env.INPUT_PATH && process.env.OUTPUT_PATH) {
    return { input: process.env.INPUT_PATH, output: process.env.OUTPUT_PATH };
  }
  const entries = fs.readdirSync("/input");
  if (entries.length !== 1) {
    throw new Error("expected exactly one file in /input, got " + entries.length);
  }
  const name = entries[0];
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  return {
    input: process.env.INPUT_PATH || path.join("/input", name),
    output: process.env.OUTPUT_PATH || path.join("/output", id + ".out"),
  };
}

function main() {
  const { input, output } = resolvePaths();
  const buf = fs.readFileSync(input);
  // Revision: store counts in a growing Uint32Array and encode them into a
  // single pre-sized Buffer, instead of building one string per line and
  // joining (500k small strings). Output is at most ~2 bytes/line for
  // typical counts, so this also avoids a second large intermediate.
  let counts = new Uint32Array(1 << 16);
  let nCounts = 0;
  let outBytes = 0;
  const pushCount = (count) => {
    if (nCounts === counts.length) {
      const bigger = new Uint32Array(counts.length * 2);
      bigger.set(counts);
      counts = bigger;
    }
    counts[nCounts++] = count;
    let digits = 1;
    for (let v = count; v >= 10; v = (v / 10) | 0) digits++;
    outBytes += digits + 1; // digits + LF
  };

  let inQuote = false;
  let boundaries = 0;
  let lineHasBytes = false;

  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === 0x0a) { // LF: end of line
      pushCount(boundaries + 1);
      inQuote = false;
      boundaries = 0;
      lineHasBytes = false;
    } else if (b === 0x22) { // double-quote
      lineHasBytes = true;
      if (inQuote && i + 1 < buf.length && buf[i + 1] === 0x22) {
        i++; // doubled quote inside quotes: literal, flag stays on
      } else {
        inQuote = !inQuote;
      }
    } else {
      lineHasBytes = true;
      if (b === 0x2c && !inQuote) boundaries++; // comma outside quotes
    }
  }
  // Spec guarantees a trailing LF; handle a final unterminated line anyway.
  if (lineHasBytes) pushCount(boundaries + 1);

  const out = Buffer.allocUnsafe(outBytes);
  let pos = 0;
  for (let k = 0; k < nCounts; k++) {
    let v = counts[k];
    let digits = 1;
    for (let t = v; t >= 10; t = (t / 10) | 0) digits++;
    let p = pos + digits;
    out[p] = 0x0a;
    while (v >= 10) {
      out[--p] = 0x30 + (v % 10);
      v = (v / 10) | 0;
    }
    out[--p] = 0x30 + v;
    pos += digits + 1;
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, out);
}

main();
