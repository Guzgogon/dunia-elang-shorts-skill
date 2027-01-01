import fs from 'node:fs';
import { inflateRawSync } from 'node:zlib';
const zip = Buffer.from(await (await fetch('https://drive.usercontent.google.com/download?id=1l20A_ZaBtrPVYEOCLIpVABVIHBWcO4G-&export=download')).arrayBuffer());
let p = zip.readUInt32LE(zip.lastIndexOf(Buffer.from('PK\x05\x06')) + 16);
let n = 0;
while (p + 46 <= zip.length && zip.readUInt32LE(p) === 0x02014b50) {
  const nl = zip.readUInt16LE(p + 28), method = zip.readUInt16LE(p + 10), a = zip.readUInt32LE(p + 42);
  const b = a + 30 + zip.readUInt16LE(a + 26) + zip.readUInt16LE(a + 28);
  const name = zip.toString('utf8', p + 46, p + 46 + nl);
  const rel = name.replace(/^raka-3d\//, '');
  if (rel.startsWith('assets/') || rel.startsWith('scripts/') || rel === 'SKILL.md' || rel === 'README.md') {
    let raw = zip.subarray(b, b + zip.readUInt32LE(p + 20));
    if (method !== 0) raw = inflateRawSync(raw);
    const out = `dist/ref/${rel}`;
    fs.mkdirSync(out.substring(0, out.lastIndexOf('/')), { recursive: true });
    fs.writeFileSync(out, raw);
    console.log(rel, raw.length);
    n++;
  }
  p += 46 + nl + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
}
console.log('extracted', n);
