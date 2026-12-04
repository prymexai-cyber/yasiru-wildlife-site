// One clean signature on every photograph: cuts off the old mark at the bottom and adds the same
// signature (tools/signature.png) in the bottom-right corner, the same design the shop uses.
// Run once per new photo:  NODE_PATH=... node tools/sign.js name:keep  (keep = share of the height to keep, e.g. 0.9)
const path = require('path');
const sharp = require('sharp');
const MARK = path.join(__dirname, 'signature.png');
async function sign(file, keep, out) {
  const img = sharp(file);
  const { width: w, height: h } = await img.metadata();
  const nh = Math.round(h * keep);
  const base = await sharp(file).extract({ left: 0, top: 0, width: w, height: nh }).toBuffer();
  const mw = Math.round(w * 0.34);
  const mark = await sharp(MARK).resize({ width: mw }).ensureAlpha().linear([1, 1, 1, 0.85], [0, 0, 0, 0]).png().toBuffer({ resolveWithObject: true });
  const margin = Math.round(Math.min(w, nh) * 0.035);
  await sharp(base).composite([{ input: mark.data, left: w - mark.info.width - margin, top: nh - mark.info.height - margin }])
    .jpeg({ quality: 92, mozjpeg: true }).toFile(out);
  return [w, nh];
}
module.exports = sign;
if (require.main === module) {
  (async () => {
    for (const arg of process.argv.slice(2)) {
      const [name, keep] = arg.split(':');
      const src = path.join(__dirname, '..', 'assets/photos/src', name + '.jpg');
      const out = process.env.OUT ? path.join(process.env.OUT, name + '.jpg') : src;
      console.log(name, await sign(src, Number(keep), out));
    }
  })();
}
