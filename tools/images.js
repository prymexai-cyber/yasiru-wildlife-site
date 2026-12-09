// Makes small, fast WebP copies of every photo in assets/photos/src (480, 960 and 1600 px wide)
// and a 1200 px JPEG for social previews. Run: NODE_PATH=../yash-wild-store/node_modules node tools/images.js
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const SRC = "assets/photos/src", OUT = "assets/photos", WIDTHS = [480, 720, 960, 1600];
(async () => {
  const meta = {};
  for (const f of fs.readdirSync(SRC).filter((f) => /\.jpe?g$/i.test(f))) {
    const slug = f.replace(/\.jpe?g$/i, '');
    const img = sharp(path.join(SRC, f)).rotate();
    const { width, height } = await img.metadata();
    const widths = WIDTHS.filter((w) => w < width).concat(width <= 1600 ? [width] : []).filter((v, i, a) => a.indexOf(v) === i);
    for (const w of widths) await sharp(path.join(SRC, f)).rotate().resize({ width: w }).webp({ quality: 76, effort: 6 }).toFile(path.join(OUT, `${slug}-${w}.webp`));
    await sharp(path.join(SRC, f)).rotate().resize({ width: Math.min(1200, width) }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, `${slug}.jpg`));
    meta[slug] = { w: width, h: height, widths };
  }
  fs.writeFileSync('tools/photo-sizes.json', JSON.stringify(meta, null, 1));
  console.log(Object.keys(meta).length, 'photos');
})();
