// ეს ფაილი აწყობს მატჩის ეკრანს: დაფას, შეხებებს, ანიმაციებსა და ფანჯრებს. თამაშის მდგომარეობა და წესები ცალკე მოდულებიდან მოდის.
import React, {memo, useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Animated, Easing, Image, Pressable, Switch, Text as NativeText, View} from 'react-native';
import {Text} from '../ui/language';
import {router, useFocusEffect} from 'expo-router';
import {useAudioPlayer} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import {LinearGradient} from 'expo-linear-gradient';
import {Art, Label, Scene, Tap, at} from '../ui/Design';
import {images, islandArt, spriteFrames, tileArt} from '../game/assets';
import {Cell, Match, clearedFraction, playerClearedPercent, safeRemaining, zoneProgress} from '../game/engine';
import {rankedClearMultiplier} from '../game/rating';
import {Bonus, CharacterId, islands} from '../game/catalog';
import {useGame} from '../game/store';
import {CharacterAvatar, characterJumpAtlases,characterPortraits} from '../ui/CharacterArt';
import {selectedBombArt, selectedFlagArt} from '../game/equipment';
import {showRewardedReviveAd} from '../game/rewardedAd';
import {gameFonts} from '../ui/fonts';
import {configureAudio} from '../game/audio';
import {whamFrames} from '../game/whamFrames';
import {pingRankApi,rankApiConfigured} from '../game/rankApi';

// ინდექსი უდრის უჯრაზე გამოსატან რიცხვს; 0-ისთვის ფერი არ გვჭირდება, რადგან ის ეკრანზე არ იწერება.
const numberColors=['','#62dcff','#9bfb72','#ffe174','#ff9a67','#e7a1ff','#ff7794','#ffffff','#ffcb6b'];
// ირჩევს იმ უჯრის კონტურის ფერს, რომელზეც პერსონაჟი დგას: დროშის, რიცხვის ან უჯრის მდგომარეობის მიხედვით.
function standingColor(cell:Cell){
  if(cell.status==='flagged')return '#ffdb75';
  if(cell.status==='revealed'&&cell.count>0)return numberColors[Math.min(8,cell.count)];
  return cell.status==='revealed'?'#fff3be':'#80f1ee';
}
// დაფის ჩარჩოების სია. ინდექსი შეესაბამება boardIsland-ის მნიშვნელობას.
const boardFrames=[images.board_frame_meadow_v3_edgefit,images.board_frame_magma_v4_edgefit,
  images.board_frame_georgia_edgefit,images.board_frame_frost_v4_edgefit,
  images.board_frame_amethyst_v4_edgefit,
  images.board_frame_coral_v4_edgefit,images.board_frame_sahara_v4_edgefit,
  images.board_frame_sakura_v3_edgefit,images.board_frame_storm_v3_edgefit,
  images.board_frame_amber_v3_edgefit,images.board_frame_celestial_v3_edgefit,
  images.board_frame_mycelium_edgefit,
  images.board_frame_clockwork_edgefit,images.board_frame_cloud_edgefit];
// მანძილის მიხედვით ითვლის ნახტომების რაოდენობას (1–4), მთლიან ხანგრძლივობას და დარტყმის ეფექტის დაწყების დროს.
// Keep movement responsive to rapid taps: one short arc follows the latest reveal.
const jumpHops=(_distance:number)=>1;
const jumpDuration=(distance:number)=>Math.min(190,118+distance*5);
const jumpImpactDelay=(_distance:number)=>0;
const introStartedAt=new Map<number,number>();
const INTRO_DURATION_MS=8000;
// ერთი უჯრის კომპონენტი. memo ეხმარება React-ს გამოტოვოს ხელახლა დახატვა, როცა გადაცემული პარამეტრები არ შეცვლილა.
const Tile=memo(function Tile({cell,size,closed,opened,flagImage,bombImage,onOpen,onFlag,flagMode,sakura}:{
  cell:Cell;size:number;closed:any;opened:any;flagImage:any;bombImage:any;onOpen:(x:number,y:number)=>void;
  onFlag:(x:number,y:number)=>void;flagMode:boolean;sakura:boolean;
}){
  // თუ უჯრა უკვე გახსნილია, ანიმაცია დასრულებული მდგომარეობიდან იწყება. გახსნისას დახურული ზედაპირი ქრება.
  const [revealMotion]=useState(()=>new Animated.Value(cell.status==='revealed'?1:0));
  useEffect(()=>{
    if(cell.status==='revealed'){
      Animated.timing(revealMotion,{toValue:1,duration:90,
        easing:Easing.out(Easing.cubic),useNativeDriver:true}).start();
    }else revealMotion.setValue(0);
  },[cell.status,revealMotion]);
  // ჩვეულებრივი შეხება ხსნის უჯრას ან აყენებს დროშას Flag რეჟიმში. ხანგრძლივი შეხება და ვებზე მარჯვენა კლიკი დროშას ცვლის.
  return <Pressable onPress={()=>flagMode?onFlag(cell.x,cell.y):onOpen(cell.x,cell.y)}
    onLongPress={()=>onFlag(cell.x,cell.y)} delayLongPress={330}
    {...({onContextMenu:(e:any)=>{e.preventDefault?.();onFlag(cell.x,cell.y)}} as any)}
    style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}>
    {/* გახსნილი ტექსტურა ქვემოთაა; დახურული ფენა გახსნისას გამჭვირვალე ხდება და ოდნავ იზრდება. */}
    <Image source={opened} resizeMode="stretch"
      style={{position:'absolute',width:size,height:size}}/>
    {sakura&&<Animated.View pointerEvents="none" style={{position:'absolute',
      width:size-3,height:size-3,borderRadius:size*.12,
      backgroundColor:'#f4e9de',borderWidth:1,borderColor:'#b67c89',
      opacity:revealMotion}}/>}
    <Animated.Image source={closed} resizeMode="stretch" pointerEvents="none"
      style={{position:'absolute',width:size,height:size,
        opacity:revealMotion.interpolate({inputRange:[0,1],outputRange:[1,0]}),
        transform:[{scale:revealMotion.interpolate({inputRange:[0,1],outputRange:[1,1.08]})}]}}/>
    <View pointerEvents="none" style={{position:'absolute',width:size-2,height:size-2,
      borderRadius:size*.13,borderWidth:cell.status==='revealed'?1:1.2,
      borderColor:cell.status==='revealed'?'#0a1723cc':'#fff2ae66',
      backgroundColor:cell.status==='revealed'?'#061b2b33':'#fff8d406'}}/>
    {/* დროშიანი უჯრის ვიზუალი: ოქროსფერი კონტური, კუთხეები და დროშის სურათი. */}
    {cell.status==='flagged'&&<View pointerEvents="none" style={{position:'absolute',
      width:size-2,height:size-2,borderWidth:Math.max(2,size*.075),borderColor:'#fff1a5',
      borderRadius:size*.13,backgroundColor:'#fbe6a51a',alignItems:'center',justifyContent:'center',
      shadowColor:'#ffd166',shadowOpacity:1,shadowRadius:7}}>
      {[0,1,2,3].map(i=><View key={i} style={{position:'absolute',
        left:i%2?undefined:1,right:i%2?1:undefined,
        top:i<2?1:undefined,bottom:i>=2?1:undefined,
        width:size*.15,height:size*.15,borderRadius:3,
        backgroundColor:'#ffe9a4',borderWidth:1,borderColor:'#9c5a19'}}/>)}
      <Image source={flagImage} resizeMode="contain" style={{width:size*.78,height:size*.78}}/>
    </View>}
    {/* გახსნილ ნაღმზე აჩვენებს ნაღმის სურათს; კონტურის ფერი აფეთქების მდგომარეობაზეა დამოკიდებული. */}
    {cell.status==='revealed'&&cell.mine&&<View pointerEvents="none"
      style={{width:size-1,height:size-1,borderRadius:size*.14,borderWidth:2,
        borderColor:cell.exploded?'#fff0a1':'#ffad65',backgroundColor:'#a51f30aa',
        alignItems:'center',justifyContent:'center',shadowColor:'#ff6b26',
        shadowOpacity:1,shadowRadius:8}}>
      <Image source={bombImage} resizeMode="contain" style={{width:size*.94,height:size*.94}}/>
    </View>}
    {/* უსაფრთხო გახსნილ უჯრაზე აჩვენებს რიცხვს მხოლოდ მაშინ, როცა მეზობლად ნაღმები არის. */}
    {cell.status==='revealed'&&!cell.mine&&cell.count>0&&<View pointerEvents="none"
      style={{minWidth:size*.64,height:size*.70,borderRadius:size*.12,
        backgroundColor:'#071928c9',borderWidth:1,borderColor:'#d9efff44',
        alignItems:'center',justifyContent:'center'}}>
      <NativeText style={{fontSize:size*.58,lineHeight:size*.67,
        fontWeight:'900',color:numberColors[Math.min(8,cell.count)],
        textShadowColor:'#000',textShadowRadius:2}}>{cell.count}</NativeText>
    </View>}
  </Pressable>;
});

// დარტყმის ვიზუალური ეფექტი: გახსნილ უჯრაზე დახურულ ტექსტურას დროებით ოთხ ნაწილად ხატავს.
function ImpactTile({cell,tile,closed,glow,duration}:{
  cell:Cell;tile:number;closed:any;glow:string;duration:number;
}){
  const [breakValue]=useState(()=>new Animated.Value(0));
  const [visible,setVisible]=useState(true);
  // ელოდება პერსონაჟის დარტყმის მომენტს, შემდეგ აცალკევებს და აქრობს ნამსხვრევებს.
  useEffect(()=>{
    if(cell.status!=='revealed')return;
    let active=true;
    const animation=Animated.sequence([
      Animated.delay(duration),
      Animated.timing(breakValue,{toValue:1,duration:105,
        easing:Easing.out(Easing.cubic),useNativeDriver:true}),
    ]);
    animation.start(({finished})=>{if(active&&finished)setVisible(false)});
    return()=>{active=false;animation.stop()};
  },[cell.status,duration,breakValue]);
  if(!visible||cell.status!=='revealed')return null;
  const half=tile/2;
  return <View pointerEvents="none" style={{position:'absolute',left:cell.x*tile,top:cell.y*tile,
    width:tile,height:tile,overflow:'visible'}}>
    {([0,1,2,3] as const).map(part=>{
      const col=part%2,row=Math.floor(part/2),x=col?1:-1,y=row?1:-1;
      return <Animated.View key={part} style={{position:'absolute',left:col*half,top:row*half,
        width:half,height:half,overflow:'hidden',
        opacity:breakValue.interpolate({inputRange:[0,.28,1],outputRange:[1,1,0]}),
        transform:[
          {translateX:breakValue.interpolate({inputRange:[0,1],outputRange:[0,x*tile*.27]})},
          {translateY:breakValue.interpolate({inputRange:[0,1],outputRange:[0,y*tile*.25]})},
          {rotate:breakValue.interpolate({inputRange:[0,1],outputRange:['0deg',`${x*y*17}deg`]})},
        ]}}>
        <Image source={closed} resizeMode="stretch" style={{position:'absolute',
          width:tile,height:tile,left:-col*half,top:-row*half}}/>
      </Animated.View>;
    })}
    <Animated.View style={{position:'absolute',left:tile*.47,top:tile*.08,
      width:tile*.07,height:tile*.83,backgroundColor:glow,borderRadius:3,
      opacity:breakValue.interpolate({inputRange:[0,.12,.55,1],outputRange:[0,.95,.65,0]}),
      transform:[{rotate:'32deg'},{scale:breakValue.interpolate({inputRange:[0,1],outputRange:[.5,1.2]})}]}}/>
    <Animated.View style={{position:'absolute',left:tile*.45,top:tile*.16,
      width:tile*.06,height:tile*.65,backgroundColor:'#fff4c8',borderRadius:3,
      opacity:breakValue.interpolate({inputRange:[0,.12,.48,1],outputRange:[0,1,.5,0]}),
      transform:[{rotate:'-48deg'}]}}/>
  </View>;
}

// Explosion-only comic frames. The overlay never captures touches or delays the board.
function ExplosionWham({x,y,tile}:{x:number;y:number;tile:number}){
  const [frame,setFrame]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>setFrame(previous=>{
      if(previous>=whamFrames.length-1){clearInterval(timer);return whamFrames.length}
      return previous+1;
    }),38);
    return()=>clearInterval(timer);
  },[]);
  if(frame>=whamFrames.length)return null;
  const width=tile*4.1,height=width*180/320;
  return <View pointerEvents="none" style={{position:'absolute',left:x*tile-width/2+tile/2,
    top:y*tile-height/2+tile/2,width,height,opacity:.9}}>
    <Image source={whamFrames[frame]} resizeMode="contain" style={{width,height}}/>
  </View>;
}

// მოთამაშის პერსონაჟის გამოსახვა: დაფაზე გადაადგილება, ჰაერში აწევა, კადრები და დაშვების ეფექტები.
function Jumper({match,tile}:{match:Match;tile:number}) {
  const {hopper}=match;
  const [phase]=useState(()=>new Animated.Value(1));
  const [positionX]=useState(()=>new Animated.Value(hopper.x*tile));
  const [positionY]=useState(()=>new Animated.Value(hopper.y*tile));
  const [height]=useState(()=>new Animated.Value(0));
  const [idle]=useState(()=>new Animated.Value(0));
  // ტაიმერები ცვლიან კადრებს. serial ახალი მოძრაობის ამოსაცნობად ინახება.
  const [frame,setFrame]=useState(0);
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const jumping=useRef(false);
  const lastSerial=useRef(hopper.serial);
  // უმოქმედობისას მსუბუქი რხევა და პოზის ცვლილება ციკლურად იმეორებს თავს.
  useEffect(()=>{
    const breath=Animated.loop(Animated.sequence([
      Animated.timing(idle,{toValue:1,duration:820,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
      Animated.timing(idle,{toValue:0,duration:940,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
      Animated.delay(500),
      Animated.timing(idle,{toValue:2,duration:230,easing:Easing.out(Easing.quad),useNativeDriver:true}),
      Animated.timing(idle,{toValue:0,duration:330,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.delay(920),
      Animated.timing(idle,{toValue:3,duration:180,easing:Easing.out(Easing.quad),useNativeDriver:true}),
      Animated.timing(idle,{toValue:0,duration:270,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.delay(1200),
    ]));
    breath.start();return()=>breath.stop();
  },[idle]);
  // თუ პერსონაჟი არ ხტება, ის პერიოდულად მოკლედ ცვლის კადრს.
  useEffect(()=>{
    let settleTimer:ReturnType<typeof setTimeout>|undefined;
    const interval=setInterval(()=>{
      if(jumping.current)return;
      setFrame(1);
      settleTimer=setTimeout(()=>{if(!jumping.current)setFrame(0)},170);
    },4700);
    return()=>{clearInterval(interval);if(settleTimer)clearTimeout(settleTimer)};
  },[]);
  // ძველი ტაიმერები იშლება. თუ serial არ შეცვლილა, პერსონაჟი მხოლოდ ახალ ზომას ან პოზიციას ერგება.
  useEffect(()=>{
    timers.current.forEach(clearTimeout);timers.current=[];
    if(lastSerial.current===hopper.serial){
      positionX.setValue(hopper.x*tile);positionY.setValue(hopper.y*tile);
      jumping.current=false;
      return;
    }
    lastSerial.current=hopper.serial;
    jumping.current=true;
    // მანძილი ითვლება რიგებისა და სვეტების სხვაობათა ჯამით. ამით განისაზღვრება ნახტომის ხანგრძლივობა და სიმაღლე.
    const distance=Math.abs(hopper.x-hopper.fromX)+Math.abs(hopper.y-hopper.fromY);
    const duration=jumpDuration(distance);
    const hops=jumpHops(distance),hopTime=duration/hops;
    const takeoff=12,landing=18,flight=hopTime-takeoff-landing;
    const apex=tile*(hops===1?.52+Math.min(7,distance)*.065:.45);
    phase.stopAnimation();phase.setValue(0);
    positionX.stopAnimation();positionY.stopAnimation();height.stopAnimation();
    // კადრების განრიგი დამოკიდებულია სკინზე: ზოგს კადრები ერთ სურათში აქვს, სხვებს ცალკე სურათებად.
    if(characterJumpAtlases[match.skin])
      Array.from({length:hops},(_,hop)=>hop).forEach(hop=>{
        [[0,1],[takeoff/hopTime,2],[(takeoff+flight*.8)/hopTime,3],[.97,0]].forEach(([t,f])=>
          timers.current.push(setTimeout(()=>setFrame(f),hop*hopTime+hopTime*t)));
      });
    else
      [[0,1],[.12,2],[.22,3],[.32,4],[.46,5],[.60,6],[.72,7],[.82,2],[.91,1],[1,0]].forEach(([t,f])=>
        timers.current.push(setTimeout(()=>setFrame(f),duration*t)));
    // გრძელი გზისას ქმნის შუალედურ წერტილებს, რათა პერსონაჟმა რამდენიმე ნახტომი გააკეთოს.
    const targets=Array.from({length:hops},(_,index)=>({
      x:(hopper.fromX+(hopper.x-hopper.fromX)*(index+1)/hops)*tile,
      y:(hopper.fromY+(hopper.y-hopper.fromY)*(index+1)/hops)*tile,
    }));
    // X, Y, სიმაღლე და ანიმაციის ფაზა პარალელურად მოძრაობს; ყოველი ნახტომი მოიცავს აფრენას, ფრენას და დაშვებას.
    const motion=Animated.parallel([
      Animated.sequence(targets.map(target=>Animated.sequence([
        Animated.delay(takeoff),
        Animated.timing(positionX,{toValue:target.x,duration:flight,
          easing:Easing.inOut(Easing.cubic),useNativeDriver:true}),
        Animated.delay(landing),
      ]))),
      Animated.sequence(targets.map(target=>Animated.sequence([
        Animated.delay(takeoff),
        Animated.timing(positionY,{toValue:target.y,duration:flight,
          easing:Easing.inOut(Easing.cubic),useNativeDriver:true}),
        Animated.delay(landing),
      ]))),
      Animated.sequence(targets.map(()=>Animated.sequence([
        Animated.delay(takeoff),
        Animated.timing(height,{toValue:-apex,duration:flight*.43,
          easing:Easing.out(Easing.cubic),useNativeDriver:true}),
        Animated.timing(height,{toValue:0,duration:flight*.57,
          easing:Easing.in(Easing.cubic),useNativeDriver:true}),
        Animated.delay(landing),
      ]))),
      Animated.timing(phase,{toValue:1,duration,easing:Easing.linear,useNativeDriver:true}),
    ]);
    motion.start(({finished})=>{if(finished)jumping.current=false});
    return()=>{timers.current.forEach(clearTimeout);motion.stop()};
  },[hopper.serial,hopper.x,hopper.y,hopper.fromX,hopper.fromY,match.skin,tile,phase,positionX,positionY,height]);
  // ირჩევს სკინის სურათებსა და ზომას. avatarW და avatarH პერსონაჟის ზომას უჯრის ზომასთან აკავშირებს.
  const atlas=characterJumpAtlases[match.skin];
  const frames=spriteFrames[match.skin as keyof typeof spriteFrames];
  const avatarW=tile*.96,avatarH=tile*1.08;
  const dx=(hopper.x-hopper.fromX)*tile,dy=(hopper.y-hopper.fromY)*tile;
  const distance=Math.abs(hopper.x-hopper.fromX)+Math.abs(hopper.y-hopper.fromY);
  const lift=tile*(distance>=4?.85:.6);
  const trail=distance>=4&&hopper.serial>0;
  const squash=[0,.12,.24,.58,.82,.91,1];
  return <>
    {/* დაშვების რგოლები და ნაპერწკლები ანიმაციის ფაზას მიჰყვება; შორ ნახტომს დამატებითი კვალი აქვს. */}
    {hopper.serial>0&&<Animated.View pointerEvents="none" style={{position:'absolute',
      left:(hopper.x+.5)*tile-tile*.42,top:(hopper.y+.5)*tile-tile*.42,
      width:tile*.84,height:tile*.84,borderRadius:tile*.22,
      borderWidth:2,borderColor:islands[match.island].glow,
      opacity:phase.interpolate({inputRange:[0,.69,.82,.91,1],outputRange:[0,0,.92,.45,0]}),
      transform:[{scale:phase.interpolate({inputRange:[0,.82,1],outputRange:[.35,.55,1.42]})}]}}/>}
    {trail&&<Animated.View pointerEvents="none" style={{position:'absolute',left:(hopper.x+.5)*tile-tile*.38,
      top:(hopper.y+.5)*tile-tile*.38,width:tile*.76,height:tile*.76,borderRadius:99,
      borderWidth:2,borderColor:islands[match.island].glow,
      opacity:phase.interpolate({inputRange:[0,.72,.82,.95,1],outputRange:[0,0,.9,.25,0]}),
      transform:[{scale:phase.interpolate({inputRange:[0,.82,1],outputRange:[.3,.4,1.55]})}]}}/>}
    {hopper.serial>0&&[0,1,2,3].map(n=><Animated.View key={`spark_${n}`} pointerEvents="none"
      style={{position:'absolute',left:(hopper.x+.5)*tile-tile*.055,
        top:(hopper.y+.5)*tile-tile*.055,width:tile*.11,height:tile*.11,
        borderRadius:tile*.025,backgroundColor:n%2?'#fff1bd':islands[match.island].glow,
        opacity:phase.interpolate({inputRange:[0,.76,.82,.96,1],outputRange:[0,0,1,.55,0]}),
        transform:[
          {translateX:phase.interpolate({inputRange:[0,.82,1],outputRange:[0,0,(n%2?1:-1)*tile*(n<2?.44:.3)]})},
          {translateY:phase.interpolate({inputRange:[0,.82,1],outputRange:[0,0,(n<2?-1:1)*tile*.33]})},
          {rotate:`${n*45}deg`},
        ]}}/>)}
    {trail&&[1,2,3].map(n=><Animated.View key={n} pointerEvents="none" style={{position:'absolute',
      left:(hopper.fromX+.5)*tile+dx*n/4,top:(hopper.fromY+.5)*tile+dy*n/4-lift*.5,
      width:tile*.13,height:tile*.13,borderRadius:99,backgroundColor:islands[match.island].glow,
      opacity:phase.interpolate({inputRange:[0,.20,.55,1],outputRange:[0,.25,.6,0]})}}/>)}
    {/* ჩრდილი დაფაზე რჩება, პერსონაჟის სურათს კი სიმაღლის ცვლადი ჰაერში სწევს. */}
    <Animated.View pointerEvents="none" style={{position:'absolute',left:tile*.27,top:tile*.79,
      width:tile*.46,height:tile*.13,borderRadius:99,backgroundColor:'#07111a99',
      opacity:phase.interpolate({inputRange:[0,.12,.5,.85,1],outputRange:[.35,.32,.12,.22,.35]}),
      transform:[{translateX:positionX},{translateY:positionY},
        {scale:phase.interpolate({inputRange:[0,.5,1],outputRange:[1,.7,1]})}]}}/>
    <Animated.View pointerEvents="none" style={{position:'absolute',
      left:tile*.5-avatarW/2,top:tile*.5-avatarH/2,
      width:avatarW,height:avatarH,
      transform:[{translateX:positionX},{translateY:Animated.add(positionY,height)}]}}>
      <Animated.View style={{width:'100%',height:'100%',transform:[
        {translateX:idle.interpolate({inputRange:[0,1,2,3],outputRange:[0,0,tile*.055,0]})},
        {translateY:idle.interpolate({inputRange:[0,1,2,3],outputRange:[0,-tile*.045,0,tile*.035]})},
        {rotate:idle.interpolate({inputRange:[0,1,2,3],outputRange:['0deg','-1deg','3deg','0deg']})},
        {scaleY:idle.interpolate({inputRange:[0,1,2,3],outputRange:[1,1.025,1,.94]})},
        {scaleX:phase.interpolate({inputRange:squash,outputRange:[1,1.1,.97,.97,1,1.13,1]})},
        {scaleY:phase.interpolate({inputRange:squash,outputRange:[1,.83,1.08,1.06,1,.79,1]})},
        {rotate:phase.interpolate({inputRange:[0,.18,.45,.76,.9,1],outputRange:dx<0?
          ['0deg','4deg','6deg','-2deg','0deg','0deg']:['0deg','-4deg','-6deg','2deg','0deg','0deg']})},
      ]}}>
        {/* ერთი დიდი სურათიდან იჭრება მიმდინარე კადრი; სხვა სკინებისთვის გამოიყენება ცალკეული სურათები. */}
        {atlas?<View style={{width:avatarW,height:avatarH,overflow:'hidden',
          transform:[{scaleX:dx<0?-1:1}]}}>
          <Image source={atlas} resizeMode="stretch" style={{position:'absolute',
            width:avatarW*2,height:avatarH*2,left:-(frame%2)*avatarW,
            top:-Math.floor(frame/2)*avatarH}}/>
        </View>:<Image source={frames?.[frame]??characterPortraits[match.skin]}
          resizeMode="contain" style={{width:'100%',height:'100%',
          transform:[{scaleX:dx<0?-1:1}]}}/>}
      </Animated.View>
    </Animated.View>
  </>;
}

// ბოტის პერსონაჟი. მისი კოორდინატების შეცვლისას გადაადგილებას მოკლე ნახტომიც ახლავს.
function RivalMarker({match,tile}:{match:Match;tile:number}){
  const hopper=match.botHopper;
  const [positionX]=useState(()=>new Animated.Value((hopper?.x??9)*tile));
  const [positionY]=useState(()=>new Animated.Value((hopper?.y??20)*tile));
  const [bounce]=useState(()=>new Animated.Value(0));
  useEffect(()=>{
    if(!hopper)return;
    bounce.setValue(0);
    const move=Animated.parallel([
      Animated.timing(positionX,{toValue:hopper.x*tile,duration:370,
        easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.timing(positionY,{toValue:hopper.y*tile,duration:370,
        easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.sequence([
        Animated.timing(bounce,{toValue:1,duration:170,useNativeDriver:true}),
        Animated.timing(bounce,{toValue:0,duration:200,useNativeDriver:true}),
      ]),
    ]);
    move.start();return()=>move.stop();
  },[hopper,tile,bounce,positionX,positionY]);
  if(!hopper||!match.botSkin)return null;
  return <Animated.View pointerEvents="none" style={{position:'absolute',
    left:-tile*.18,top:-tile*.65,width:tile*1.36,height:tile*1.36,
    transform:[{translateX:positionX},{translateY:positionY},
      {translateY:bounce.interpolate({inputRange:[0,1],outputRange:[0,-tile*.9]})}]}}>
    <CharacterAvatar id={match.botSkin} size={tile*1.36}/>
  </Animated.View>;
}

// მატჩის მთავარი ეკრანი: თამაშის მდგომარეობას კითხულობს და მოთამაშის მოქმედებებს dispatch-ით აგზავნის.
export default function MatchScreen(){
  const {state,dispatch}=useGame(),match=state.match;
  const [countdown,setCountdown]=useState(()=>match&&['ranked','event'].includes(match.mode)?2:-1);
  const [exitFade]=useState(()=>new Animated.Value(0));
  const leaving=useRef(false);
  const leaveTo=useCallback((route:string)=>{
    if(leaving.current)return;
    leaving.current=true;
    Animated.timing(exitFade,{toValue:1,duration:220,easing:Easing.inOut(Easing.quad),
      useNativeDriver:true}).start(()=>{dispatch({type:'exit'});router.replace(route as any)});
  },[dispatch,exitFade]);
  const countdownMatchId=match?.id;
  const countdownMode=match?.mode;
  useEffect(()=>{
    if(countdownMatchId==null||!['ranked','event'].includes(countdownMode||'')){
      const clear=setTimeout(()=>setCountdown(-1),0);return()=>clearTimeout(clear);
    }
    const kickoff=setTimeout(()=>setCountdown(2),0);
    const first=setTimeout(()=>setCountdown(1),700);
    const second=setTimeout(()=>setCountdown(0),1400);
    const end=setTimeout(()=>setCountdown(-1),2050);
    return()=>{clearTimeout(kickoff);clearTimeout(first);clearTimeout(second);clearTimeout(end)};
  },[countdownMatchId,countdownMode]);
  // ამ ეკრანზე დაბრუნებისას მატჩს პაუზიდან ხსნის.
  useFocusEffect(useCallback(()=>{
    dispatch({type:'pause',paused:false});
  },[dispatch]));
  // ფანჯრებისა და შეტყობინების ადგილობრივი მდგომარეობა. ეს ცვლადები ეკრანს ეკუთვნის და არა თამაშის წესებს.
  const [confirmExit,setConfirmExit]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [leaveLoss,setLeaveLoss]=useState(false);
  const [adNotice,setAdNotice]=useState('');
  const [rankConnection,setRankConnection]=useState<'unknown'|'online'|'offline'>('unknown');
  useEffect(()=>{
    if(match?.mode!=='ranked'||match.ended||!rankApiConfigured)return;
    let active=true;
    const check=()=>{void pingRankApi().then(online=>{
      if(active)setRankConnection(online?'online':'offline');
    })};
    check();const timer=setInterval(check,7000);
    return()=>{active=false;clearInterval(timer)};
  },[match?.id,match?.mode,match?.ended]);
  const [tilePulse]=useState(()=>new Animated.Value(0));
  // ხმის რესურსები. ქვემოთ open, flag და მოგების ეფექტი განსაზღვრავს, რომელი ხმა როდის ირთვება.
  const jumpSfx=useAudioPlayer(require('../../assets/audio/klinGGGG.wav'));

  const flagSfx=useAudioPlayer(require('../../assets/audio/Flagbm.wav'));
  const winSfx=useAudioPlayer(require('../../assets/audio/winA.wav'));
  const bombSfx=useAudioPlayer(require('../../assets/audio/bombA.wav'));
  const matchMusic=useAudioPlayer(require('../../assets/audio/match-theme.mp3'));
  const alternateMusic=useAudioPlayer(require('../../assets/audio/fulltheme.mp3'));
  const startSfx=useAudioPlayer(require('../../assets/audio/Match-start.mp3'));
  const [introFinishedFor,setIntroFinishedFor]=useState<Match['id']|null>(null);
  const audioMatchId=match?.id;
  const activeAudioMatch=!!match&&!match.ended;
  const effectsEnabled=state.profile.soundEffectsEnabled;
  const introResolved=audioMatchId!=null&&introFinishedFor===audioMatchId;

  // The start cue plays once. The loop track begins eight seconds after the
  // cue starts, independently of audio completion events and match timing.
  useFocusEffect(useCallback(()=>{
    if(!activeAudioMatch||audioMatchId==null||introResolved)return;
    if(!effectsEnabled){setIntroFinishedFor(audioMatchId);return;}
    const alreadyStarted=introStartedAt.get(audioMatchId);
    const startedAt=alreadyStarted??Date.now();
    if(alreadyStarted==null){
      introStartedAt.set(audioMatchId,startedAt);
      configureAudio(startSfx,state.profile.musicVolume,false);
      void startSfx.seekTo(0).then(()=>startSfx.play()).catch(error=>
        console.warn('Match start sound:',error));
    }
    const remaining=Math.max(0,INTRO_DURATION_MS-(Date.now()-startedAt));
    const timer=setTimeout(()=>setIntroFinishedFor(audioMatchId),remaining);
    return()=>{
      clearTimeout(timer);
      startSfx.pause();
    };
  },[activeAudioMatch,audioMatchId,introResolved,effectsEnabled,startSfx,
    state.profile.musicVolume]));

  // ლუპი იწყება დასრულების სიგნალის შემდეგ, არა ფიქსირებული ტაიმერით.
  // გამორთული Sound effects-ის შემთხვევაში სტარტის ხმას გამოვტოვებთ.
  const playMatchMusic=activeAudioMatch&&state.profile.musicEnabled&&
    (introResolved||!effectsEnabled);
  useFocusEffect(useCallback(()=>{
    if(!playMatchMusic||audioMatchId==null)return;
    const player=state.profile.musicTheme===2?alternateMusic:matchMusic;
    configureAudio(player,state.profile.musicVolume,true);
    player.play();
    return()=>{player.pause()};
  },[matchMusic,alternateMusic,playMatchMusic,audioMatchId,
    state.profile.musicTheme,state.profile.musicVolume]));

  // ვინახავთ მოთამაშის არჩეულ უჯრას, სანამ თამაშის მდგომარეობა განახლდება.
  const pendingBlast=useRef<{
    matchId:Match['id'];index:number;cells:Match['cells'];
  }|null>(null);
  const [blast,setBlast]=useState<{matchId:number;index:number;serial:number}|null>(null);

  const lastWinPlayed=useRef<number|null>(null);
  // The frame and viewport keep their natural size. Only the board content zooms and pans.
  const [flagMode,setFlagMode]=useState(false),[zoom,setZoom]=useState(1);
  const zoomValue=useRef(1),pan=useRef(new Animated.ValueXY()).current;
  const panValue=useRef({x:0,y:0});
  const lastTouch=useRef<{x:number;y:number;distance:number|null}|null>(null);
  const mousePointer=useRef<{x:number;y:number}|null>(null);
  const dragged=useRef(false);
  const [buddyFloat]=useState(()=>new Animated.Value(0));
  // ზედა ზოლში მარჯვენა ავატარის რხევა.
  useEffect(()=>{
    const motion=Animated.loop(Animated.sequence([
      Animated.timing(buddyFloat,{toValue:1,duration:1350,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.timing(buddyFloat,{toValue:0,duration:1350,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
    ]));
    motion.start();return()=>motion.stop();
  },[buddyFloat]);
  // პერსონაჟის მიმდინარე უჯრის კონტურის პულსაცია. ეს მხოლოდ ვიზუალური ეფექტია.
  useEffect(()=>{
    const motion=Animated.loop(Animated.sequence([
      Animated.timing(tilePulse,{toValue:1,duration:750,easing:Easing.inOut(Easing.sin),
        useNativeDriver:true}),
      Animated.timing(tilePulse,{toValue:0,duration:750,easing:Easing.inOut(Easing.sin),
        useNativeDriver:true}),
    ]));motion.start();return()=>motion.stop();
  },[tilePulse]);
  // უჯრის გახსნის მოთხოვნას თამაშს გადასცემს. ხმა და ვიბრაცია პროფილის პარამეტრებზეა დამოკიდებული.
  // Stable handlers let memoized tiles skip rendering when unrelated cells change.
  const boardState=useRef({cells:match?.cells,id:match?.id,cols:match?.cols});
  useLayoutEffect(()=>{
    boardState.current={cells:match?.cells,id:match?.id,cols:match?.cols};
  },[match?.cells,match?.id,match?.cols]);
  const open=useCallback((x:number,y:number)=>{
    if(dragged.current){dragged.current=false;return}
    const {cells:matchCells,id:matchId,cols:matchCols}=boardState.current;
    if(matchCells&&matchId!=null&&matchCols!=null){
      const index=y*matchCols+x;
      // უკვე აფეთქებულ უჯრაზე განმეორებით დაჭერა ხმას არ იმეორებს.
      const cell=matchCells[index];
      pendingBlast.current=cell&&!cell.exploded?{matchId,index,cells:matchCells}:null;
    }else pendingBlast.current=null;
    dispatch({type:'reveal',x,y});
    if(state.profile.soundEffectsEnabled){
      // 2-წამიანი ნახტომის ეფექტი ორმაგ სიჩქარეზე დაახლოებით 1 წამს გრძელდება.
      configureAudio(jumpSfx,state.profile.effectsVolume);
      void jumpSfx.seekTo(0).then(()=>{
        jumpSfx.setPlaybackRate(2);
        jumpSfx.play();
      }).catch(error=>console.warn('Jump sound:',error));
    }
    if(state.profile.hapticsEnabled)void Haptics.selectionAsync();
  },[dispatch,jumpSfx,state.profile.soundEffectsEnabled,
    state.profile.hapticsEnabled,state.profile.effectsVolume]);

  // აფეთქების ხმა მხოლოდ მაშინ ირთვება, როცა არჩეული უჯრა მართლა აფეთქდა.
  useEffect(()=>{
    const pending=pendingBlast.current;
    if(!pending)return;
    if(!match||match.id!==pending.matchId){
      pendingBlast.current=null;
      return;
    }
    const exploded=match.cells[pending.index]?.exploded;
    if(!exploded&&match.cells===pending.cells)return;
    pendingBlast.current=null;
    if(exploded){
      setBlast(previous=>({matchId:match.id,index:pending.index,
        serial:(previous?.serial??0)+1}));
      if(state.profile.soundEffectsEnabled){
        configureAudio(bombSfx,state.profile.effectsVolume);
        void bombSfx.seekTo(0).then(()=>bombSfx.play());
      }
    }
  },[match,bombSfx,state.profile.soundEffectsEnabled,state.profile.effectsVolume]);
  // დროშის მონიშვნის მოთხოვნას გზავნის; სურვილისამებრ უკრავს ხმას და იძლევა ვიბრაციას.
  const flag=useCallback((x:number,y:number)=>{
    if(dragged.current){dragged.current=false;return}
    dispatch({type:'flag',x,y});
    if(state.profile.soundEffectsEnabled){configureAudio(flagSfx,state.profile.effectsVolume);
      void flagSfx.seekTo(0).then(()=>flagSfx.play());}
    if(state.profile.hapticsEnabled)void Haptics.selectionAsync();
  },[dispatch,flagSfx,state.profile.soundEffectsEnabled,state.profile.hapticsEnabled,
    state.profile.effectsVolume]);
  // მოგების ხმას თითო მატჩზე ერთხელ უკრავს. ამავე ბლოკშია წარმატების ვიბრაციაც.
  useEffect(()=>{
    if(!match?.ended||!match.victory||!state.profile.soundEffectsEnabled||
      lastWinPlayed.current===match.id)return;
    lastWinPlayed.current=match.id;
    configureAudio(winSfx,state.profile.effectsVolume);
    void winSfx.seekTo(0).then(()=>winSfx.play());
    if(state.profile.hapticsEnabled)void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success);
  },[match?.id,match?.ended,match?.victory,state.profile.soundEffectsEnabled,
    state.profile.hapticsEnabled,state.profile.effectsVolume,winSfx]);
  // მატჩის ჩატვირთვამდე აჩვენებს შეტყობინებას; თუ მონაცემები მზადაა და მატჩი არ არსებობს, მთავარ ეკრანზე ბრუნდება.
  useEffect(()=>{if(state.ready&&!match)router.replace('/')},[state.ready,match]);
  if(!match) return <Scene>{s=><Label s={s} text="Loading board…" x={30} y={450} w={375} h={50}/>}</Scene>;
  // Journey-ში ვიზუალი მიმდინარე კუნძულს მიჰყვება. სხვა რეჟიმები პროფილში არჩეულ დაფასა და ინვენტარს იყენებს.
  const boardIsland=match.mode==='journey'?match.island:state.profile.selectedBoard;
  const art=islandArt[boardIsland],tiles=tileArt[boardIsland];
  const bombImage=selectedBombArt(match.mode==='journey'?'meadow':state.profile.selectedBomb);
  const flagImage=selectedFlagArt(match.mode==='journey'?'meadow':state.profile.selectedFlag);
  // ამზადებს პროგრესს, ზონების მონაცემებს და აღდგენის შეთავაზების პირობებს; ეკრანი მათ მხოლოდ წარმოაჩენს.
  const progress=Math.floor(clearedFraction(match)*100);
  const zones=zoneProgress(match),competitive=match.mode==='ranked'||match.mode==='2v2'||match.mode==='event';
  const offlineRewards=match.mode!=='ranked'&&match.mode!=='2v2';
  const reviveOffer=match.mode==='ranked'&&match.ended&&!match.awarded&&
    !match.victory&&(match.attemptsLeft??1)<=0&&!(match.rewardedRevivesUsed??0);
  const classicOffer=match.mode==='classic'&&match.ended&&!match.awarded&&
    !match.victory&&!(match.classicRevivesUsed??0);
  const buddySkin:CharacterId=match.botSkin??'pilot';
  // წამებს ეკრანზე გამოსატან MM:SS ფორმატში გარდაქმნის.
  const time=`${String(Math.floor(match.time/60)).padStart(2,'0')}:${String(match.time%60).padStart(2,'0')}`;
  return <Scene background="#102a45">{s=>{
    // დაფის ზომა: თითო უჯრა ისე ითვლება, რომ დაფა გამოყოფილ სიგანესა და სიმაღლეში ჩაეტიოს, შემდეგ ემატება მასშტაბი.
    const spaceW=405*s.sx,spaceH=770*s.sy;
    const tile=Math.min(spaceW/match.cols,spaceH/match.rows);
    const boardW=tile*match.cols,boardH=tile*match.rows;
    // Keep the square grid centered between the HUD and the bottom controls.
    const boardX=(s.width-boardW)/2,boardY=118*s.sy+(spaceH-boardH)/2;
    const movePan=(dx:number,dy:number)=>{
      const limitX=boardW*(zoomValue.current-1)/2;
      const limitY=boardH*(zoomValue.current-1)/2;
      panValue.current={x:Math.max(-limitX,Math.min(limitX,panValue.current.x+dx)),
        y:Math.max(-limitY,Math.min(limitY,panValue.current.y+dy))};
      pan.setValue(panValue.current);
    };
    const changeZoom=(next:number)=>{
      zoomValue.current=Math.max(1,Math.min(1.8,next));
      setZoom(zoomValue.current);
      if(zoomValue.current===1){panValue.current={x:0,y:0};pan.setValue({x:0,y:0})}
      else movePan(0,0);
    };
    return <>
      {/* ეკრანის ფონური ფენები: კუნძულის ფონი, დამუქება და დაფის დეკორატიული ჩარჩო. */}
      <Art s={s} source={art.bg} x={0} y={0} w={435} h={975}/>
      <View style={[at(s,0,0,435,975),{backgroundColor:'#0c183860'}]}/>
      <Image pointerEvents="none" source={boardFrames[boardIsland]} resizeMode="stretch"
        style={{position:'absolute',left:0,top:84*s.sy,width:s.width,
          height:834*s.sy,opacity:1}}/>
      {/* ზედა ზოლი: უკან გასვლა, მოთამაშის ავატარი, ტაიმერი, მარჯვენა ავატარი და პარამეტრები. */}
      <Tap s={s} x={7} y={4} w={47} h={44} onPress={()=>{
        if(match.ended)leaveTo(match.mode==='event'?'/events':'/');
        else setConfirmExit(true);
      }}>
        <Image source={images.ui_icon_back_v3} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
      </Tap>
      <View style={[at(s,65,4,50,43),{borderRadius:15,borderWidth:2,borderColor:'#77eaff',
        backgroundColor:'#10345bdd',overflow:'hidden',alignItems:'center',justifyContent:'center'}]} pointerEvents="none">
        <CharacterAvatar id={match.skin} size={Math.min(46*s.sx,39*s.sy)}/>
      </View>
      <Label s={s} text="YOU" x={69} y={34} w={43} h={13} size={9} color="#c9f5ff"/>
      <Label s={s} text={time} x={152} y={8} w={131} h={35} size={20} color="#fff2bc"/>
      {competitive&&<View style={[at(s,315,4,50,43),{borderRadius:15,borderWidth:2,borderColor:'#ffd66d',
        backgroundColor:'#3a2356dd',overflow:'hidden',alignItems:'center',justifyContent:'center'}]} pointerEvents="none">
        <Animated.View style={{transform:[{translateY:buddyFloat.interpolate({
            inputRange:[0,1],outputRange:[0,-3*s.sy]})}]}}>
          <CharacterAvatar id={buddySkin} size={Math.min(46*s.sx,39*s.sy)}/>
        </Animated.View>
      </View>}
      {competitive&&<Label s={s} text={`BOT · ${match.botName??'Rival'}`}
        x={283} y={34} w={96} h={13} size={9} color="#fff0c3"/>
      }
      <Tap s={s} x={382} y={4} w={45} h={44} onPress={()=>{
        if(!competitive)dispatch({type:'pause',paused:true});
        setShowSettings(true);
      }}>
        <Image source={images.ui_icon_settings_v3} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
      </Tap>
      {/* შეჯიბრებით რეჟიმში ზონების პროგრესია; სხვა რეჟიმებში ჩანს ეტაპი, საერთო პროგრესი და სიცოცხლეები. */}
      <View style={[at(s,19,49,397,35),{backgroundColor:'#171529ec',borderColor:islands[boardIsland].glow,
        borderWidth:2,borderRadius:14,alignItems:'center',justifyContent:'center'}]}>
        {competitive?<View style={{width:'100%',height:'100%',flexDirection:'row'}}>
          {([
            [`RIVAL · ${(match.rivalScore??0).toFixed(1)} PT`,zones.rival,'#f59dce','40%'],
            [zones.centerUnlocked?'SHARED':'LOCKED',zones.center,'#fbe483','20%'],
            [`YOU · ${match.score.toFixed(1)} PT`,zones.own,'#83ecfb','40%'],
          ] as [string,number,string,string][]).map(([title,value,color,width])=><View key={title}
            style={{width,paddingHorizontal:4,justifyContent:'center'}}>
            <Text numberOfLines={1} style={{color:'white',fontSize:8*s.sx,fontWeight:'900',textAlign:'center'}}>
              {title} {Math.round(value*100)}%</Text>
            <View style={{height:5,borderRadius:3,backgroundColor:'#34445c',overflow:'hidden',marginTop:3}}>
              <View style={{height:5,width:`${value*100}%`,backgroundColor:color}}/>
            </View>
          </View>)}
        </View>:<><Text numberOfLines={1} style={{color:'white',fontWeight:'900',fontSize:13*s.sx}}>
          {match.mode==='classic'?'CLASSIC':
            `${islands[match.island].name.toUpperCase()} · ${match.stage}/30`}
          {'  '}· {progress}% · ♥ {match.lives}
        </Text>
        <View style={{height:5,width:'93%',borderRadius:3,backgroundColor:'#34445c',overflow:'hidden'}}>
          <View style={{height:5,width:`${progress}%`,backgroundColor:islands[boardIsland].glow}}/>
        </View></>}
      </View>
      {match.mode==='ranked'&&rankConnection==='offline'&&<View pointerEvents="none"
        style={[at(s,38,86,359,26),{borderRadius:10,borderWidth:1,
          borderColor:'#ffbe8c',backgroundColor:'#5b2029ed',alignItems:'center',
          justifyContent:'center'}]}>
        <Text style={{color:'#fff0d6',fontSize:10*s.sx,fontWeight:'900'}}>
          CONNECTION LOST · BOT MATCH CONTINUES · RP SYNC PENDING</Text>
      </View>}
      {/* The fixed viewport clips only the zoomed board. The frame sits outside it. */}
      <View onTouchStart={event=>{
          const touches=event.nativeEvent.touches;
          lastTouch.current=touches.length>=2?{x:0,y:0,distance:Math.hypot(
            touches[0].pageX-touches[1].pageX,touches[0].pageY-touches[1].pageY)}:
            {x:touches[0]?.pageX??0,y:touches[0]?.pageY??0,distance:null};
          dragged.current=false;
        }} onTouchMove={event=>{
          const touches=event.nativeEvent.touches;
          const previous=lastTouch.current;if(!previous)return;
          if(touches.length>=2){
            const distance=Math.hypot(touches[0].pageX-touches[1].pageX,
              touches[0].pageY-touches[1].pageY);
            if(previous.distance&&Math.abs(distance-previous.distance)>3){
              changeZoom(zoomValue.current*distance/previous.distance);
              dragged.current=true;
            }
            lastTouch.current={x:0,y:0,distance};
          }else if(touches.length===1&&previous.distance===null&&zoomValue.current>1){
            const dx=touches[0].pageX-previous.x,dy=touches[0].pageY-previous.y;
            if(Math.abs(dx)+Math.abs(dy)>2){movePan(dx,dy);dragged.current=true}
            lastTouch.current={x:touches[0].pageX,y:touches[0].pageY,distance:null};
          }
        }} onTouchEnd={()=>{lastTouch.current=null}}
        {...({onWheel:(event:any)=>{
          event.preventDefault?.();
          const delta=event.nativeEvent?.deltaY??event.deltaY;
          changeZoom(zoomValue.current+(delta<0?.08:-.08));
        },onMouseDown:(event:any)=>{
          if(zoomValue.current>1)mousePointer.current={x:event.pageX,y:event.pageY};
          dragged.current=false;
        },onMouseMove:(event:any)=>{
          if(!mousePointer.current)return;
          const dx=event.pageX-mousePointer.current.x,dy=event.pageY-mousePointer.current.y;
          if(Math.abs(dx)+Math.abs(dy)>2){movePan(dx,dy);dragged.current=true}
          mousePointer.current={x:event.pageX,y:event.pageY};
        },onMouseUp:()=>{mousePointer.current=null},
        onMouseLeave:()=>{mousePointer.current=null}
        } as any)}
        style={{position:'absolute',left:boardX,top:boardY,width:boardW,height:boardH,
        borderColor:islands[boardIsland].glow,borderWidth:1,borderRadius:5,
        backgroundColor:'#101b2c',overflow:'hidden'}}>
        <Animated.View style={{position:'absolute',left:0,top:0,width:boardW,height:boardH,
          transform:[{translateX:pan.x},{translateY:pan.y},{scale:zoom}]}}>
        {/* თამაშის მდგომარეობაში არსებული უჯრები რიგებად იხატება. აქ მათი ზომა, ტექსტურები და შეხების ფუნქციები გადაეცემა. */}
        <View style={{flexDirection:'row',flexWrap:'wrap',width:boardW,height:boardH}}>
          {match.cells.map(cell=><Tile key={`${cell.x}_${cell.y}`} cell={cell} size={tile}
            closed={tiles.closed} opened={tiles.opened} flagImage={flagImage} bombImage={bombImage}
            onOpen={open} onFlag={flag} flagMode={flagMode} sakura={boardIsland===6}/>)}
        </View>
        {/* ჩაკეტილი ზონების ვიზუალური საფარი. pointerEvents="none" ნიშნავს, რომ ის შეხებას თავად არ იჭერს. */}
        {competitive&&!zones.centerUnlocked&&<View pointerEvents="none" style={{position:'absolute',
          left:0,top:zones.centerStart*tile,width:boardW,height:(zones.ownStart-zones.centerStart)*tile,
          backgroundColor:'#08162bc4',borderTopWidth:2,borderBottomWidth:2,borderColor:'#ffd46b99',
          alignItems:'center',justifyContent:'center'}}>
          <Text style={{color:'#fff0a6',fontSize:11,fontWeight:'900',textAlign:'center'}}>
            CLEAR 75% OF YOUR ZONE</Text>
        </View>}
        {competitive&&!zones.rivalUnlocked&&<View pointerEvents="none" style={{position:'absolute',
          left:0,top:0,width:boardW,height:zones.centerStart*tile,
          backgroundColor:'#08162ba8',borderBottomWidth:2,borderColor:'#ff9bb188',
          alignItems:'center',justifyContent:'center'}}>
          <Text style={{color:'#ffe2df',fontSize:11,fontWeight:'900',textAlign:'center'}}>
            {zones.centerUnlocked?'CLEAR SHARED ZONE':'RIVAL ZONE LOCKED'}</Text>
        </View>}
        {competitive&&[zones.centerStart,zones.ownStart].map((row,i)=><View key={row}
          pointerEvents="none" style={{position:'absolute',left:0,top:row*tile-1,
            width:boardW,height:2,backgroundColor:i?'#ffe493aa':'#ffb9d6aa',
            shadowColor:i?'#ff9ac7':'#ffdb68',shadowOpacity:.95,shadowRadius:6}}/>)}
        {/* დარტყმის ეფექტი, მოთამაშე და კონკურენტულ რეჟიმში ბოტი დაფის ზედა ფენაზე იხატება. */}
        {match.hopper.serial>0&&<ImpactTile key={match.hopper.serial}
          cell={match.cells[match.hopper.y*match.cols+match.hopper.x]}
          tile={tile} closed={tiles.closed} glow={islands[boardIsland].glow}
          duration={jumpImpactDelay(Math.abs(match.hopper.x-match.hopper.fromX)+
            Math.abs(match.hopper.y-match.hopper.fromY))}/>}
        {blast?.matchId===match.id&&<ExplosionWham key={blast.serial}
          x={blast.index%match.cols} y={Math.floor(blast.index/match.cols)} tile={tile}/>}
        {state.profile.showPlayerCharacter&&<Jumper match={match} tile={tile}/>}
        {competitive&&state.profile.showRivalCharacter&&<RivalMarker match={match} tile={tile}/>}
        {/* მიმდინარე უჯრის მოციმციმე კონტური. მისი ფერი standingColor-ში განისაზღვრება. */}
        <Animated.View pointerEvents="none" style={{position:'absolute',
          left:match.hopper.x*tile+1,top:match.hopper.y*tile+1,
          width:tile-2,height:tile-2,borderWidth:2.5,borderRadius:Math.max(4,tile*.13),
          borderColor:standingColor(match.cells[match.hopper.y*match.cols+match.hopper.x]),
          backgroundColor:'#ffffff0b',shadowColor:standingColor(
            match.cells[match.hopper.y*match.cols+match.hopper.x]),
          shadowOpacity:1,shadowRadius:10,opacity:tilePulse.interpolate({inputRange:[0,1],
            outputRange:[.68,1]})}}/>
        </Animated.View>
      </View>
      {/* ქვედა ზოლი: დროშის რეჟიმი და ბონუსები. Ranked-ში ბონუსების ნაცვლად ინსტრუქცია ჩანს. */}
      <View style={[at(s,9,918,417,54),{borderRadius:18,borderWidth:2,borderColor:islands[boardIsland].glow,
        backgroundColor:'#151429ee',flexDirection:'row',justifyContent:'space-around',alignItems:'center'}]}>
        <Pressable onPress={()=>setFlagMode(!flagMode)} style={{alignItems:'center',opacity:flagMode?1:.72}}>
          <Image source={flagImage} resizeMode="contain" style={{width:37*s.sx,height:39*s.sy}}/>
          <Text style={{color:flagMode?'#ffdc58':'white',fontSize:10*s.sx,fontWeight:'900'}}>FLAG</Text>
        </Pressable>
        {match.mode==='ranked'&&<View style={{alignItems:'center',maxWidth:285*s.sx}}>
          <Text style={{color:'#ffe0a1',fontSize:12*s.sx,fontWeight:'900',textAlign:'center'}}>
            SAFE LEFT {safeRemaining(match)} · CLEAR {playerClearedPercent(match)}% · RP ×{rankedClearMultiplier(playerClearedPercent(match))}</Text>
          <Text style={{color:'#d2ecf4',fontSize:9*s.sx,fontWeight:'800',textAlign:'center'}}>
            NEXT TIERS: 60% ×3 · 90% ×9</Text>
        </View>}
        {match.mode!=='ranked'&&([['life','♥ +1'],['reveal','4 TILES'],['mark','BOMB']] as [Bonus,string][]).map(([power,title])=><Pressable key={power}
          disabled={!match.bonuses.includes(power)||match.used.includes(power)||match.ended}
          onPress={()=>dispatch({type:'power',power})} style={{alignItems:'center',opacity:match.bonuses.includes(power)&&!match.used.includes(power)?.95:.35}}>
          <Image source={power==='life'?images.gh_obsidian_power_life:
            power==='reveal'?images.gh_obsidian_power_reveal_four:images.gh_obsidian_bomb}
            resizeMode="contain" style={{width:33*s.sx,height:35*s.sy}}/>
          <Text style={{color:'white',fontSize:9*s.sx,fontWeight:'900'}}>{title}</Text>
        </Pressable>)}
      </View>
      {/* Ranked-ის მცდელობები ამოიწურა: რეკლამით დაბრუნების შეთავაზება ან მარცხის მიღება. */}
      {reviveOffer&&!leaveLoss&&<View style={[at(s,37,340,361,245),{
        borderWidth:3,borderColor:'#ffdf62',backgroundColor:'#102a51f7',borderRadius:25,
        padding:18,alignItems:'center',justifyContent:'center'}]}>
        <Image source={images.ui_stun_v4} resizeMode="contain" style={{width:58,height:58}}/>
        <Text style={{fontWeight:'900',fontSize:21,color:'#fff0b7',marginTop:5}}>
          THREE ATTEMPTS USED</Text>
        <Text style={{color:'#d6f5ff',fontSize:12,textAlign:'center',marginTop:6}}>
          Watch a rewarded ad to continue with one attempt.</Text>
        {adNotice&&<Text style={{color:'#ffd3aa',fontSize:11,marginTop:4}}>{adNotice}</Text>}
        <Pressable onPress={async()=>{
          const rewarded=await showRewardedReviveAd();
          if(rewarded)dispatch({type:'adRevive'});
          else setAdNotice('Rewarded ads are not configured yet.');
        }} style={{backgroundColor:'#ffca44',borderRadius:12,paddingHorizontal:18,
          paddingVertical:9,marginTop:10}}>
          <Text style={{color:'#4d301b',fontWeight:'900'}}>WATCH AD TO CONTINUE</Text>
        </Pressable>
        <Pressable onPress={()=>dispatch({type:'declineRevive'})} style={{padding:8}}>
          <Text style={{color:'#d4e6ee',fontWeight:'800'}}>ACCEPT DEFEAT</Text>
        </Pressable>
      </View>}
      {/* Classic-ის აღდგენა: ოქროთი ან დაჯილდოებული რეკლამით. რეკლამის შედეგი წყვეტს, გაიგზავნება თუ არა აღდგენის მოქმედება. */}
      {classicOffer&&!leaveLoss&&<View style={[at(s,37,315,361,310),{
        borderWidth:3,borderColor:'#ffdf62',backgroundColor:'#102a51f7',borderRadius:25,
        padding:17,alignItems:'center',justifyContent:'center'}]}>
        <Image source={bombImage} resizeMode="contain" style={{width:57,height:57}}/>
        <Text style={{fontFamily:gameFonts.display,fontSize:25,color:'#fff0b7'}}>
          ONE MORE CHANCE?</Text>
        <Text style={{color:'#d6f5ff',fontSize:12,textAlign:'center',marginVertical:7}}>
          Continue this Classic game with one life.</Text>
        {!!state.message&&<Text style={{color:'#ffe3a3',fontSize:11}}>{state.message}</Text>}
        {!!adNotice&&<Text style={{color:'#ffe3a3',fontSize:11}}>{adNotice}</Text>}
        <View style={{flexDirection:'row',gap:9,marginTop:9}}>
          <Pressable onPress={()=>dispatch({type:'goldRevive'})}
            style={{backgroundColor:'#ffd13c',padding:10,borderRadius:12}}>
            <Text style={{color:'#54300e',fontWeight:'900'}}>200 GOLD</Text>
          </Pressable>
          <Pressable onPress={async()=>{
            const rewarded=await showRewardedReviveAd();
            if(rewarded)dispatch({type:'classicAdRevive'});
            else setAdNotice('Rewarded ads are not configured yet.');
          }} style={{backgroundColor:'#239bc7',padding:10,borderRadius:12}}>
            <Text style={{color:'white',fontWeight:'900'}}>WATCH AD</Text>
          </Pressable>
        </View>
        <Pressable onPress={()=>dispatch({type:'declineClassicRevive'})} style={{padding:10}}>
          <Text style={{color:'#c8dce6',fontWeight:'800'}}>ACCEPT DEFEAT</Text>
        </Pressable>
        <Pressable onPress={()=>dispatch({type:'retry'})}
          style={{backgroundColor:'#1a91bd',borderRadius:13,paddingHorizontal:30,
            paddingVertical:9,marginTop:3}}>
          <Text style={{fontWeight:'900',color:'white'}}>PLAY AGAIN</Text>
        </Pressable>
      </View>}
      {/* დასრულებული მატჩის შედეგი: მოგება ან მარცხი, ქულა, დრო და Ranked-ის შემთხვევაში რეიტინგის ცვლილება. */}
      {match.ended&&!reviveOffer&&!classicOffer&&!leaveLoss&&<View style={[at(s,37,
        offlineRewards?235:277,361,offlineRewards?470:390),{borderWidth:3,borderColor:'#ffdf62',
        backgroundColor:'#102a51f5',borderRadius:25,padding:16,alignItems:'center',justifyContent:'center',
        shadowColor:'#ffca51',shadowOpacity:match.victory?.65:.2,shadowRadius:20,elevation:12}]}>
        <LinearGradient pointerEvents="none" colors={match.victory?
          ['#287194','#102b56','#0b1735']:['#31445e','#16253e','#101c30']}
          style={{position:'absolute',left:0,right:0,top:0,bottom:0,borderRadius:22}}/>
        <View pointerEvents="none" style={{position:'absolute',left:20,right:20,top:7,
          height:2,backgroundColor:match.victory?'#fff1b8':'#9bb2c8',borderRadius:2}}/>
        {match.victory&&<Image source={images.ui_victory_trophy_v1} resizeMode="contain"
          style={{width:100*s.sx,height:92*s.sy,marginBottom:3}}/>}
        <Text style={{fontFamily:gameFonts.display,fontSize:28,color:'#fff0b7',
          textShadowColor:match.victory?'#bd7a18':'#173652',textShadowRadius:5}}>
          {match.mode==='ranked'?(match.victory?'RANKED WIN':'RANKED LOSS'):
            match.victory?'VICTORY!':'GAME OVER'}</Text>
        <Text style={{color:'white',fontWeight:'800',fontSize:16,marginVertical:9}}>
          {competitive?`You ${match.score.toFixed(1)} · Rival ${(match.rivalScore??0).toFixed(1)}`:
            `Score ${match.score.toFixed(1)}`} · {time}</Text>
        {competitive&&<Text style={{color:'#bceeff',fontSize:12,marginBottom:6}}>
          {match.centerFirst==='player'?'You reached the center first':
            match.centerFirst==='rival'?'Rival reached the center first':'Center not reached'}</Text>}
        {match.mode==='ranked'&&match.ratingDelta!=null&&<Text
          style={{color:match.ratingDelta>=0?'#a5f7c8':'#ffb8ae',fontSize:18,
            fontWeight:'900',marginBottom:7}}>
          {match.ratingDelta>=0?'+':''}{match.ratingDelta} RP · {match.ratingBefore} → {match.ratingAfter}
        </Text>}
        {match.mode==='ranked'&&<Text style={{color:'#bceeff',fontSize:12,
          fontWeight:'900',marginBottom:6}}>
          YOUR BOARD CLEAR {match.boardClearedPct??0}% · ELO ×{match.ratingMultiplier??1}
        </Text>}
        {match.mode==='classic'&&match.victory&&<View style={{flexDirection:'row',
          alignItems:'center',gap:8,marginBottom:6}}>
          <Image source={images.gh_figma_coin} resizeMode="contain" style={{width:38,height:38}}/>
          <Text style={{color:'#ffe49b',fontFamily:gameFonts.display,fontSize:22}}>
            +{match.awardedCoins??Math.floor(50*([2,1.7,1.3,1][Math.min(3,match.bonuses.length)]))} GOLD
          </Text>
        </View>}
        {offlineRewards&&<Text style={{color:'#bceeff',fontWeight:'900',fontSize:16,
          marginBottom:5}}>+{match.awardedXp??Math.floor((match.victory?120:40)*
          ([2,1.7,1.3,1][Math.min(3,match.bonuses.length)]))} XP</Text>}
        <Text style={{color:'#bceeff',fontWeight:'800',textAlign:'center',marginBottom:8}}>{state.message}</Text>
        {match.mode==='classic'&&match.victory&&!match.coinsDoubled&&<Pressable
          onPress={async()=>{
            const rewarded=await showRewardedReviveAd();
            if(rewarded)dispatch({type:'doubleClassicCoins'});
            else setAdNotice('Rewarded ads are not configured yet.');
          }} style={{backgroundColor:'#1a91bd',borderRadius:13,
            paddingHorizontal:18,paddingVertical:10,marginBottom:8}}>
          <Text style={{color:'white',fontFamily:gameFonts.bold,fontSize:14}}>
            DOUBLE COINS · WATCH AD</Text>
        </Pressable>}
        {offlineRewards&&!match.xpDoubled&&<Pressable onPress={async()=>{
          const rewarded=await showRewardedReviveAd();
          if(rewarded)dispatch({type:'doubleOfflineXp'});
          else setAdNotice('Rewarded ads are not configured yet.');
        }} style={{backgroundColor:'#176a9c',borderRadius:13,paddingHorizontal:18,
          paddingVertical:9,marginBottom:8}}>
          <Text style={{color:'white',fontFamily:gameFonts.bold,fontSize:14}}>
            DOUBLE XP · WATCH AD</Text>
        </Pressable>}
        {offlineRewards&&!!adNotice&&<Text style={{color:'#ffe4ad',fontSize:11,
          marginBottom:5}}>{adNotice}</Text>}
        <Pressable onPress={()=>leaveTo(match.mode==='journey'?'/journey':
          match.mode==='event'?'/events':'/')}
          style={{backgroundColor:'#ffd622',borderRadius:13,paddingHorizontal:35,paddingVertical:11}}>
          <Text style={{fontWeight:'900',color:'#4a2b17'}}>CONTINUE</Text>
        </Pressable>
        {!match.victory&&<Pressable onPress={()=>{
          if(match.mode==='ranked'){dispatch({type:'exit'});router.replace('/online?mode=ranked')}
          else dispatch({type:'retry'});
        }} style={{backgroundColor:'#1a91bd',borderRadius:13,paddingHorizontal:32,
          paddingVertical:9,marginTop:8}}>
          <Text style={{fontWeight:'900',color:'white'}}>PLAY AGAIN</Text>
        </Pressable>}
      </View>}
      {/* გაბრუების ფანჯარა: დარჩენილი წამები, მცდელობები და დანებების ღილაკი. */}
      {!match.ended&&(match.stunSeconds??0)>0&&<View style={[at(s,37,347,361,237),{
        borderWidth:3,borderColor:'#ffca77',backgroundColor:'#102a51f5',
        borderRadius:25,padding:18,alignItems:'center',justifyContent:'center'}]}>
        <Image source={images.ui_stun_v4} resizeMode="contain"
          style={{width:76*s.sx,height:71*s.sy,marginBottom:3}}/>
        <Text style={{fontWeight:'900',fontSize:24,color:'#fff0b7'}}>STUNNED</Text>
        <Text style={{color:'#d6f5ff',fontSize:17,fontWeight:'800',marginTop:11}}>
          Back in {match.stunSeconds}s · {match.attemptsLeft} attempts left</Text>
        <Text style={{color:'#b8d9e8',fontSize:12,textAlign:'center',marginTop:8}}>
          Your rival keeps clearing tiles while you recover.</Text>
        <Pressable onPress={()=>dispatch({type:'surrender'})}
          style={{backgroundColor:'#eadcc6',borderRadius:13,paddingHorizontal:26,
            paddingVertical:10,marginTop:18}}>
          <Text style={{fontWeight:'900',color:'#543224'}}>SURRENDER</Text>
        </Pressable>
      </View>}
      {/* მატჩიდან გასვლის დადასტურება. გასვლის არჩევა თამაშს დანებების მოქმედებას უგზავნის. */}
      {confirmExit&&<View style={[at(s,36,342,363,250),{borderWidth:3,
        borderColor:'#ffe49a',backgroundColor:'#102a51fb',borderRadius:25,
        padding:20,alignItems:'center',justifyContent:'center'}]}>
        <Text style={{fontSize:23,color:'#fff0b7',fontWeight:'900',textAlign:'center'}}>
          ABANDON MATCH?</Text>
        <Text style={{color:'#c9e7f3',textAlign:'center',marginTop:9}}>
          Leaving now counts as a loss.</Text>
        <View style={{flexDirection:'row',gap:12,marginTop:19}}>
          <Pressable onPress={()=>setConfirmExit(false)} style={{backgroundColor:'#1a8dca',
            borderRadius:12,paddingHorizontal:22,paddingVertical:11}}>
            <Text style={{color:'white',fontWeight:'900'}}>KEEP PLAYING</Text>
          </Pressable>
          <Pressable onPress={()=>{setConfirmExit(false);setLeaveLoss(true);
            dispatch({type:'surrender'});}} style={{backgroundColor:'#ffca44',
            borderRadius:12,paddingHorizontal:22,paddingVertical:11}}>
            <Text style={{color:'#4d301b',fontWeight:'900'}}>LEAVE</Text>
          </Pressable>
        </View>
      </View>}
      {/* დანებების შემდეგ მარცხის ეკრანი და მთავარ მენიუში დაბრუნება. */}
      {leaveLoss&&<View style={[at(s,57,371,321,178),{borderWidth:3,
        borderColor:'#ffe49a',backgroundColor:'#102a51fc',borderRadius:24,
        padding:18,alignItems:'center',justifyContent:'center'}]}>
        <Text style={{fontSize:24,color:'#fff0b7',fontWeight:'900',textAlign:'center'}}>
          YOU LOSE THE GAME</Text>
        <Text style={{color:'#c9e7f3',textAlign:'center',marginTop:7}}>
          Leaving the match counts as a loss.</Text>
        {match.mode==='ranked'&&match.ratingDelta!=null&&<Text
          style={{color:'#ffb5ad',fontSize:19,fontWeight:'900',marginTop:8}}>
          {match.ratingDelta} RP · {match.ratingBefore} → {match.ratingAfter}
        </Text>}
        <Pressable onPress={()=>{dispatch({type:'exit'});router.replace('/')}}
          style={{backgroundColor:'#ffca44',borderRadius:12,paddingHorizontal:35,
            paddingVertical:10,marginTop:16}}>
          <Text style={{color:'#4d301b',fontWeight:'900'}}>HOME</Text>
        </Pressable>
      </View>}
      {/* პარამეტრები: მუსიკა, ეფექტები და ვიბრაცია. Solo პაუზდება, შეჯიბრებითი მატჩი კი გრძელდება. */}
      {countdown>=0&&<View style={[at(s,0,0,435,975),{backgroundColor:'#071d3899',
        alignItems:'center',justifyContent:'center'}]}>
        {match.mode==='ranked'&&<View style={{alignItems:'center',marginBottom:28*s.sy}}>
          <Text style={{fontFamily:gameFonts.display,fontSize:30*s.sx,color:'#ffe6a4'}}>
            {state.profile.displayName} VS {match.botName??'Rival'}</Text>
          <Text style={{fontFamily:gameFonts.bold,fontSize:18*s.sx,color:'#c5f4fb',
            marginTop:5}}>{state.profile.rankedRating} RP · {match.botRating??1000} RP</Text>
        </View>}
        <Text style={{fontFamily:gameFonts.display,fontSize:countdown===0?64*s.sx:92*s.sx,
          color:'#fff0a9',textShadowColor:'#ffc12a',textShadowRadius:20}}>
          {countdown===0?'GO!':countdown}</Text>
      </View>}
      {showSettings&&<View style={[at(s,0,0,435,975),{backgroundColor:'#061b37c9',
        alignItems:'center',justifyContent:'center'}]}>
        <View style={{width:348*s.sx,borderWidth:3,borderColor:'#ffe4a1',
          borderRadius:25,backgroundColor:'#0b3762',padding:20,
          shadowColor:'#06162a',shadowOpacity:.8,shadowRadius:18,elevation:18}}>
          <Text style={{fontSize:27*s.sx,fontWeight:'900',color:'#fff1b2',
            textAlign:'center',marginBottom:4}}>MATCH SETTINGS</Text>
          <Text style={{color:'#c7eaf4',fontSize:12*s.sx,textAlign:'center',marginBottom:15}}>
            {competitive?'The match keeps running.':'Solo match paused.'}</Text>
          {([['Music','musicEnabled'],['Sound effects','soundEffectsEnabled'],
            ['Haptics','hapticsEnabled'],['My character','showPlayerCharacter'],
            ['Rival character','showRivalCharacter']] as const).map(([title,key])=><View key={key}
            style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',
              paddingVertical:8,borderBottomWidth:1,borderBottomColor:'#ffffff29'}}>
            <Text style={{color:'#fff1c5',fontSize:16*s.sx,fontWeight:'800'}}>{title}</Text>
            <Switch value={state.profile[key]} onValueChange={()=>dispatch({type:'toggleSetting',key})}
              trackColor={{false:'#355574',true:'#36b8bd'}} thumbColor="#ffe19b"/>
          </View>)}
          <Pressable onPress={()=>{setShowSettings(false);
            if(!competitive)dispatch({type:'pause',paused:false});}}
            style={{backgroundColor:'#ffd13c',borderRadius:14,alignItems:'center',
              paddingVertical:12,marginTop:20,borderWidth:2,borderColor:'#fff0ad'}}>
            <Text style={{fontSize:17,fontWeight:'900',color:'#56310f'}}>BACK TO MATCH</Text>
          </Pressable>
        </View>
      </View>}
      <Animated.View pointerEvents="none" style={[at(s,0,0,435,975),{
        backgroundColor:'#38b5d8',opacity:exitFade}]}/>
    </>;
  }}</Scene>;
}
