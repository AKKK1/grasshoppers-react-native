const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'assets', 'game');
const allFiles = fs.readdirSync(dir);
const retiredCharacterAssets = new Set([
  'gh_profile_avatar_david.webp', 'gh_profile_avatar_david.png',
  'gogo_profile_portrait.webp',
  'hero_david_jump_v2.webp', 'hero_david_jump_v2.png',
  'hero_david_v2.webp', 'hero_david_v2.png',
  'hero_gogo_v2.webp', 'hero_gogo_v2.png',
]);
const files = allFiles.filter(x => /\.(png|webp)$/.test(x) &&
  !retiredCharacterAssets.has(x) &&
  (x.endsWith('.webp') || !allFiles.includes(x.replace(/\.png$/, '.webp')))).sort();
const key = x => x.replace(/\.(png|webp)$/, '').replace(/[^a-zA-Z0-9_]/g, '_');
let code = '// Generated from assets/game. Run npm run assets after adding files.\n';
code += 'export const images = {\n';
for (const file of files) code += `  ${key(file)}: require('../../assets/game/${file}'),\n`;
code += '} as const;\n\n';
const ids = ['warden', 'cartographer', 'botanist', 'engineer', 'courier'];
code += 'export const spriteFrames = {\n';
for (const id of ids) {
  code += `  ${id}: [${Array.from({length: 8}, (_, i) => `require('../../assets/game/sprites/${id}_${i}.png')`).join(', ')}],\n`;
}
code += '} as const;\n\n';
const art = ['01','03','11','02','04','05','06','07','08','09','10','12','13','14'];
code += 'export const islandArt = [\n';
for (const n of art) code += `  { bg: images.gh_theme_${n}_bg, island: images.gh_theme_${n}_island, plate: images.${Number(n)>10?'gh_theme_01_nameplate':`gh_theme_${n}_nameplate`} },\n`;
code += '] as const;\n\n';
const material = ['forest','magma','georgia','frost','amethyst','coral','sahara','royal','moonstone','copper','obsidian'];
code += 'export const tileArt = [\n';
for (const m of material) code += m==='georgia'?
  `  { closed: images.catalog_georgia_closed, opened: images.catalog_georgia_opened },\n`:
  `  { closed: images.catalog_${m}_closed_a, opened: images.catalog_${m}_revealed },\n`;
for (const m of ['mycelium','clockwork','cloud'])
  code += `  { closed: images.catalog_${m}_closed, opened: images.catalog_${m}_opened },\n`;
code += '] as const;\n';
fs.mkdirSync(path.join(__dirname, '..', 'src', 'game'), {recursive:true});
fs.writeFileSync(path.join(__dirname, '..', 'src', 'game', 'assets.ts'), code);
console.log(`Registered ${files.length} images and ${ids.length * 8} sprite frames.`);
