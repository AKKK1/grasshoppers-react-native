const sharp=require('sharp');
const path=require('path');

// The frame is a separate overlay. Its center must remain fully transparent,
// and its inner edge must never obscure a playable tile.
const WIDTH=870,HEIGHT=1668;
const SIDE=36,TOP=70,BOTTOM=60;
const names=['meadow_v3','magma_v4','frost_v4','amethyst_v4',
  'coral_v4','sahara_v4','sakura_v3','storm_v3','amber_v3','celestial_v3'];
const root=path.join(__dirname,'..','assets','game');

async function main(){
  for(const name of names){
    const input=path.join(root,`board_frame_${name}_slim.webp`);
    const output=path.join(root,`board_frame_${name}_edgefit.webp`);
    const {width,height}=await sharp(input).metadata();
    const sourceTop=Math.round(height*.095);
    const sourceBottom=Math.round(height*.095);
    const sourceSide=Math.round(width*.095);
    const middleHeight=HEIGHT-TOP-BOTTOM;
    const top=await sharp(input).extract({left:0,top:0,width,height:sourceTop})
      .resize(WIDTH,TOP,{fit:'fill'}).png().toBuffer();
    const bottom=await sharp(input).extract({left:0,top:height-sourceBottom,
      width,height:sourceBottom}).resize(WIDTH,BOTTOM,{fit:'fill'}).png().toBuffer();
    const left=await sharp(input).extract({left:0,top:sourceTop,
      width:sourceSide,height:height-sourceTop-sourceBottom})
      .resize(SIDE,middleHeight,{fit:'fill'}).png().toBuffer();
    const right=await sharp(input).extract({left:width-sourceSide,top:sourceTop,
      width:sourceSide,height:height-sourceTop-sourceBottom})
      .resize(SIDE,middleHeight,{fit:'fill'}).png().toBuffer();
    await sharp({create:{width:WIDTH,height:HEIGHT,channels:4,
      background:{r:0,g:0,b:0,alpha:0}}}).composite([
        {input:left,left:0,top:TOP},{input:right,left:WIDTH-SIDE,top:TOP},
        {input:top,left:0,top:0},{input:bottom,left:0,top:HEIGHT-BOTTOM},
      ])
      .webp({quality:88,effort:5}).toFile(output);
    console.log(path.basename(output));
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
