// Cuts the one-time opening from an MP3 at a frame boundary without re-encoding.
const fs=require('node:fs');
const path=require('node:path');

const root=path.join(__dirname,'..','assets','audio');
const source=fs.readFileSync(path.join(root,'fulltheme.mp3'));
const bitrateTables={
  v1l1:[0,32,64,96,128,160,192,224,256,288,320,352,384,416,448],
  v1l2:[0,32,48,56,64,80,96,112,128,160,192,224,256,320,384],
  v1l3:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],
  v2l1:[0,32,48,56,64,80,96,112,128,144,160,176,192,224,256],
  v2l2:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],
};
function frameAt(offset){
  if(offset+4>source.length||source[offset]!==0xff||(source[offset+1]&0xe0)!==0xe0)return null;
  const version=(source[offset+1]>>3)&3,layer=(source[offset+1]>>1)&3;
  const bitrateIndex=(source[offset+2]>>4)&15,rateIndex=(source[offset+2]>>2)&3;
  if(version===1||layer===0||bitrateIndex===0||bitrateIndex===15||rateIndex===3)return null;
  const v1=version===3;
  const rate=[44100,48000,32000][rateIndex]/(v1?1:version===2?2:4);
  const table=bitrateTables[`${v1?'v1':'v2'}l${4-layer}`]??bitrateTables.v2l2;
  const bitrate=table[bitrateIndex]*1000;
  const padding=(source[offset+2]>>1)&1;
  const samples=layer===3?384:layer===2?1152:v1?1152:576;
  const length=layer===3?Math.floor(12*bitrate/rate+padding)*4:
    Math.floor((v1||layer===2?144:72)*bitrate/rate+padding);
  return length>=24&&offset+length<=source.length?{length,seconds:samples/rate}:null;
}

let cursor=0;
if(source.toString('ascii',0,3)==='ID3'){
  cursor=10+((source[6]&127)<<21)+((source[7]&127)<<14)+
    ((source[8]&127)<<7)+(source[9]&127);
}
while(cursor<source.length&&!frameAt(cursor))cursor++;
let elapsed=0,cut=-1,frames=0;
while(cursor<source.length){
  const frame=frameAt(cursor);
  if(!frame)break;
  if(cut<0&&elapsed>=8)cut=cursor;
  elapsed+=frame.seconds;frames++;cursor+=frame.length;
}
if(cut<0||frames<100||elapsed<30)throw Error('Could not parse the match music safely');
const output=path.join(root,'match-theme-loop.mp3');
fs.writeFileSync(output,source.subarray(cut,cursor));
console.log(`Parsed ${frames} frames, ${elapsed.toFixed(2)}s; loop begins at 8s and lasts ${(elapsed-8).toFixed(2)}s: ${output}`);
