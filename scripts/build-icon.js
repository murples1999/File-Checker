const { default: pngToIco } = require('png-to-ico');
const sharp = require('sharp');
const fs = require('fs');
const os = require('os');
const path = require('path');

async function buildIcon() {
  const src = path.join(__dirname, '..', 'Icon.png');
  const dest = path.join(__dirname, '..', 'build', 'icon.ico');
  const destPng = path.join(__dirname, '..', 'build', 'icon.png');

  const sizes = [16, 32, 48, 64, 128, 256];
  const tmpFiles = [];

  for (const s of sizes) {
    const tmp = path.join(os.tmpdir(), `icon_${s}.png`);
    await sharp(src).resize(s, s).png().toFile(tmp);
    tmpFiles.push(tmp);
  }

  const ico = await pngToIco(tmpFiles);
  fs.writeFileSync(dest, ico);
  fs.copyFileSync(src, destPng);

  tmpFiles.forEach(f => fs.unlinkSync(f));
  console.log(`Icon built: ${dest}`);
}

buildIcon().catch(err => { console.error(err); process.exit(1); });
