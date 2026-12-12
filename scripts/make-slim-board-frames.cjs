const path=require('path');
const sharp=require('sharp');

// Reposition only the side rails. Natural-size corner stones cover the joins.
const names=['meadow_v3','magma_v4','frost_v4','amethyst_v4','coral_v4',
  'sahara_v4','sakura_v3','storm_v3','amber_v3','celestial_v3'];
const base=path.join(__dirname,'..','assets','game');

async function make(name){
  const source=path.join(base,`board_frame_${name}.webp`);
  const {width:w,height:h}=await sharp(source).metadata();
  const crop=Math.round(w*.117),rail=Math.round(w*.048);
  const cornerW=Math.round(w*.14),cornerH=Math.round(h*.105);
  const cut=async(left,top,width,height,outWidth=width,outHeight=height)=>
    sharp(source).extract({left,top,width,height})
      .resize(outWidth,outHeight,{fit:'fill'}).png().toBuffer();
  const fadedCorner=async(left,top,fromTop)=>{
    const raster=await cut(left,top,cornerW,cornerH);
    const opaque=fromTop?0:cornerH;
    const fading=fromTop?cornerH:0;
    const mask=Buffer.from(`<svg width="${cornerW}" height="${cornerH}"><defs><linearGradient id="fade" x1="0" y1="${opaque}" x2="0" y2="${fading}" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="white" stop-opacity="1"/><stop offset="55%" stop-color="white" stop-opacity="1"/><stop offset="100%" stop-color="white" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#fade)"/></svg>`);
    return sharp(raster).composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
  };
  const middleW=w-2*crop;
  const layers=[
    {input:await cut(0,0,crop,h,rail,h),left:0,top:0},
    {input:await cut(crop,0,middleW,h,w-2*rail,h),left:rail,top:0},
    {input:await cut(w-crop,0,crop,h,rail,h),left:w-rail,top:0},
    {input:await fadedCorner(0,0,true),left:0,top:0},
    {input:await fadedCorner(w-cornerW,0,true),left:w-cornerW,top:0},
    {input:await fadedCorner(0,h-cornerH,false),left:0,top:h-cornerH},
    {input:await fadedCorner(w-cornerW,h-cornerH,false),left:w-cornerW,top:h-cornerH},
  ];
  await sharp({create:{width:w,height:h,channels:4,background:'#00000000'}})
    .composite(layers).webp({quality:88,effort:6})
    .toFile(path.join(base,`board_frame_${name}_slim.webp`));
}
Promise.all(names.map(make)).then(()=>console.log(`Made ${names.length} slim frames`))
  .catch(error=>{console.error(error);process.exitCode=1});
