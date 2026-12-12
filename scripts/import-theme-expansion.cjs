const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const source = path.join(root, 'assets', 'game', 'concepts', 'theme_expansion');
const dest = path.join(root, 'assets', 'game');
const themes = [
  ['11', 'georgia'],
  ['12', 'mycelium'],
  ['13', 'clockwork'],
  ['14', 'cloud'],
];

async function save(input, output, width, height, quality = 82) {
  await sharp(path.join(source, input)).resize(width, height, {fit: 'fill'})
    .webp({quality, effort: 5}).toFile(path.join(dest, output));
}

async function saveFrame(theme) {
  const width = 870, height = 1668, sideSource = 70, sideTarget = 30, cap = 64;
  const base = await sharp(path.join(source, `${theme}_frame.png`))
    .resize(width, height, {fit: 'fill'}).png().toBuffer();
  const segments = [
    {input: await sharp(base).extract({left: 0, top: 0, width, height: cap})
      .png().toBuffer(), left: 0, top: 0},
    {input: await sharp(base).extract({left: 0, top: height-cap, width, height: cap})
      .png().toBuffer(), left: 0, top: height-cap},
  ];
  for (const right of [false, true]) {
    const input = await sharp(base).extract({left: right?width-sideSource:0,
      top: cap, width: sideSource, height: height-2*cap})
      .resize(sideTarget, height-2*cap, {fit: 'fill'}).png().toBuffer();
    segments.push({input, left: right?width-sideTarget:0, top: cap});
  }
  await sharp({create: {width, height, channels: 4, background: '#00000000'}})
    .composite(segments).webp({quality: 86, effort: 5})
    .toFile(path.join(dest, `board_frame_${theme}_edgefit.webp`));
}

async function splitPair(theme, suffix, outputs) {
  const input = path.join(source, `${theme}_${suffix}.png`);
  const {width, height} = await sharp(input).metadata();
  const half = Math.floor(width / 2);
  for (const [index, output] of outputs.entries()) {
    const left = index === 0 ? 0 : half;
    const segmentWidth = index === 0 ? half : width - half;
    const segment = await sharp(input).extract({left, top: 0, width: segmentWidth, height})
      .png().toBuffer();
    const buffer = await sharp(segment).trim({background: '#00000000', threshold: 10})
      .png().toBuffer();
    await sharp(buffer).resize(256, 256, {fit: 'contain', background: '#00000000'})
      .webp({quality: 88, effort: 5})
      .toFile(path.join(dest, output));
  }
}

(async () => {
  for (const [number, theme] of themes) {
    await save(`${theme}_island.png`, `gh_theme_${number}_island.webp`, 1024, 683);
    await save(`${theme}_bg.png`, `gh_theme_${number}_bg.webp`, 435, 975, 80);
    await saveFrame(theme);
    await splitPair(theme, 'tiles', [
      `catalog_${theme}_closed.webp`, `catalog_${theme}_opened.webp`]);
    await splitPair(theme, 'equipment', [
      `equipment_bomb_${theme}.webp`, `equipment_flag_${theme}.webp`]);
  }
  await sharp(path.join(source, 'victory_hero.png'))
    .resize(512, 512, {fit: 'contain', background: '#00000000'})
    .webp({quality: 86, effort: 5})
    .toFile(path.join(dest, 'ui_victory_trophy_v1.webp'));
  console.log('Imported 4 island themes and the victory trophy.');
})().catch(error => {console.error(error); process.exitCode = 1;});
