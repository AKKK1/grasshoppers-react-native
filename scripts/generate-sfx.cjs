const fs=require('node:fs');
const path=require('node:path');

const rate=16000;
const output=path.join(__dirname,'..','assets','audio');
fs.mkdirSync(output,{recursive:true});
function writeWav(name,seconds,tone){
  const count=Math.floor(rate*seconds),data=Buffer.alloc(count*2);
  for(let i=0;i<count;i++){
    const t=i/rate,p=i/count;
    const envelope=Math.min(1,p*45)*Math.pow(1-p,2);
    const value=Math.max(-1,Math.min(1,tone(t,p)*envelope*.48));
    data.writeInt16LE(Math.round(value*32767),i*2);
  }
  const header=Buffer.alloc(44);
  header.write('RIFF',0);header.writeUInt32LE(36+data.length,4);
  header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);
  header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);
  header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*2,28);
  header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);
  header.write('data',36);header.writeUInt32LE(data.length,40);
  fs.writeFileSync(path.join(output,`${name}.wav`),Buffer.concat([header,data]));
}
writeWav('jump',.19,(t,p)=>Math.sin(2*Math.PI*(370+480*p)*t));
writeWav('flag',.12,(t,p)=>Math.sin(2*Math.PI*(610-100*p)*t)+.18*Math.sin(2*Math.PI*1220*t));
writeWav('nav',.105,(t,p)=>.55*Math.sin(2*Math.PI*(610+180*p)*t)+
  .18*Math.sin(2*Math.PI*(1210+120*p)*t));
writeWav('win',.48,(t,p)=>{
  const notes=[523,659,784,1047];
  const f=notes[Math.min(3,Math.floor(p*4))];
  return .75*Math.sin(2*Math.PI*f*t)+.22*Math.sin(2*Math.PI*f*2*t);
});
console.log('Generated 4 short WAV effects');
