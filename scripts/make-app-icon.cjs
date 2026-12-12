const sharp=require('sharp');
const path=require('path');
const root=path.join(__dirname,'..');
const logo=path.join(root,'assets/game/gh_home_logo_v4.png');
const out=path.join(root,'assets/game');
const background=Buffer.from(`<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="a"><stop stop-color="#12759c"/><stop offset="0.55" stop-color="#0a3f70"/>
<stop offset="1" stop-color="#071c42"/></radialGradient></defs>
<rect width="1024" height="1024" rx="220" fill="url(#a)"/>
<circle cx="512" cy="512" r="425" fill="none" stroke="#52dfe0" stroke-width="14"/>
<circle cx="512" cy="512" r="404" fill="none" stroke="#fbd76e" stroke-width="5"/>
</svg>`);
async function run(){
  const mark=await sharp(logo).resize({width:860}).png().toBuffer();
  const meta=await sharp(mark).metadata();
  const left=Math.round((1024-meta.width)/2),top=Math.round((1024-meta.height)/2);
  await sharp(background).composite([{input:mark,left,top}]).png().toFile(path.join(out,'app_icon_v1.png'));
  await sharp({create:{width:1024,height:1024,channels:4,background:'#00000000'}})
    .composite([{input:mark,left,top}]).png().toFile(path.join(out,'app_icon_foreground_v1.png'));
}
run().catch(error=>{console.error(error);process.exitCode=1});
