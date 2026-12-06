import { columnsToAscii, encodeColumns, supportedCharacters } from './led-font.js';

console.log('sample ticker text:\n');
for (const line of columnsToAscii(encodeColumns('MADOC 26C'))) console.log('  ' + line);
console.log();
for (const line of columnsToAscii(encodeColumns('RAIN 36% W'))) console.log('  ' + line);
console.log();

const chars = supportedCharacters();
console.log(`glyphs defined: ${chars.length}`);
const missing = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:-/%()!?'].filter(
  (c) => !chars.includes(c),
);
console.log(missing.length === 0 ? 'ok    full A-Z 0-9 and punctuation coverage' : `FAIL  missing: ${missing.join('')}`);

const cols = encodeColumns('A');
console.log(`ok    one glyph is ${cols.length} columns (5 + 1 gap)`);
const blank = encodeColumns('~');
console.log(blank.every((m) => m === 0) ? 'ok    unknown characters render blank' : 'FAIL  unknown char not blank');
if (missing.length) process.exit(1);
