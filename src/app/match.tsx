import React, {memo, useCallback, useEffect, useRef, useState} from 'react';
import {Animated, Easing, Image, Pressable, Text, View} from 'react-native';
import {router} from 'expo-router';
import {Art, Label, Scene, Tap, at} from '../ui/Design';
import {images, islandArt, spriteFrames, tileArt} from '../game/assets';
import {Cell, Match, clearedFraction} from '../game/engine';
import {Bonus, CharacterId, islands} from '../game/catalog';
import {useGame} from '../game/store';
import {CharacterAvatar, characterJumpAtlases} from '../ui/CharacterArt';
import {selectedBombArt, selectedFlagArt} from '../game/equipment';

const numberColors=['','#62dcff','#9bfb72','#ffe174','#ff9a67','#e7a1ff','#ff7794','#ffffff','#ffcb6b'];
const jumpHops=(distance:number)=>Math.min(4,Math.max(1,Math.ceil(distance/4)));
const jumpDuration=(distance:number)=>distance<=4?245+distance*9:
  Math.min(520,280+jumpHops(distance)*52);
const jumpImpactDelay=(distance:number)=>jumpDuration(distance)-(jumpHops(distance)===1?56:18);
const Tile=memo(function Tile({cell,size,closed,opened,flagImage,bombImage,onOpen,onFlag,flagMode}:{
  cell:Cell;size:number;closed:any;opened:any;flagImage:any;bombImage:any;onOpen:(x:number,y:number)=>void;
  onFlag:(x:number,y:number)=>void;flagMode:boolean;
}){
  return <Pressable onPress={()=>flagMode?onFlag(cell.x,cell.y):onOpen(cell.x,cell.y)}
    onLongPress={()=>onFlag(cell.x,cell.y)} delayLongPress={330}
    {...({onContextMenu:(e:any)=>{e.preventDefault?.();onFlag(cell.x,cell.y)}} as any)}
    style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}>
    <Image source={cell.status==='revealed'?opened:closed} resizeMode="stretch"
      style={{position:'absolute',width:size,height:size}}/>
    <View pointerEvents="none" style={{position:'absolute',width:size-2,height:size-2,
      borderRadius:size*.13,borderWidth:cell.status==='revealed'?1:1.2,
      borderColor:cell.status==='revealed'?'#0a1723cc':'#fff2ae66',
      backgroundColor:cell.status==='revealed'?'#061b2b33':'#fff8d406'}}/>
    {cell.status==='flagged'&&<Image source={flagImage} resizeMode="contain"
      style={{width:size*.79,height:size*.79}}/>}
    {cell.status==='revealed'&&cell.mine&&<Image source={bombImage} resizeMode="contain"
      style={{width:size*.80,height:size*.80}}/>}
    {cell.status==='revealed'&&!cell.mine&&cell.count>0&&<View pointerEvents="none"
      style={{minWidth:size*.64,height:size*.70,borderRadius:size*.12,
        backgroundColor:'#071928c9',borderWidth:1,borderColor:'#d9efff44',
        alignItems:'center',justifyContent:'center'}}>
      <Text style={{fontSize:size*.58,lineHeight:size*.67,
        fontWeight:'900',color:numberColors[Math.min(8,cell.count)],
        textShadowColor:'#000',textShadowRadius:2}}>{cell.count}</Text>
    </View>}
  </Pressable>;
});

function ImpactTile({cell,tile,closed,glow,duration}:{
  cell:Cell;tile:number;closed:any;glow:string;duration:number;
}){
  const [breakValue]=useState(()=>new Animated.Value(0));
  const [visible,setVisible]=useState(true);
  useEffect(()=>{
    if(cell.status!=='revealed')return;
    let active=true;
    const animation=Animated.sequence([
      Animated.delay(duration),
      Animated.timing(breakValue,{toValue:1,duration:145,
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

function Jumper({match,tile}:{match:Match;tile:number}) {
  const {hopper}=match;
  const [phase]=useState(()=>new Animated.Value(1));
  const [positionX]=useState(()=>new Animated.Value(hopper.x*tile));
  const [positionY]=useState(()=>new Animated.Value(hopper.y*tile));
  const [height]=useState(()=>new Animated.Value(0));
  const [idle]=useState(()=>new Animated.Value(0));
  const [frame,setFrame]=useState(0);
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastSerial=useRef(hopper.serial);
  useEffect(()=>{
    const breath=Animated.loop(Animated.sequence([
      Animated.timing(idle,{toValue:1,duration:1200,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
      Animated.timing(idle,{toValue:0,duration:1200,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
    ]));
    breath.start();return()=>breath.stop();
  },[idle]);
  useEffect(()=>{
    timers.current.forEach(clearTimeout);timers.current=[];
    if(lastSerial.current===hopper.serial){
      positionX.setValue(hopper.x*tile);positionY.setValue(hopper.y*tile);
      return;
    }
    lastSerial.current=hopper.serial;
    const distance=Math.abs(hopper.x-hopper.fromX)+Math.abs(hopper.y-hopper.fromY);
    const duration=jumpDuration(distance);
    const hops=jumpHops(distance),hopTime=duration/hops;
    const takeoff=hops===1?38:12,landing=hops===1?56:18,flight=hopTime-takeoff-landing;
    const apex=tile*(hops===1?.52+Math.min(7,distance)*.065:.45);
    phase.stopAnimation();phase.setValue(0);
    positionX.stopAnimation();positionY.stopAnimation();height.stopAnimation();
    if(characterJumpAtlases[match.skin]||match.skin==='david')
      Array.from({length:hops},(_,hop)=>hop).forEach(hop=>{
        [[0,1],[takeoff/hopTime,2],[(takeoff+flight*.8)/hopTime,3],[.97,0]].forEach(([t,f])=>
          timers.current.push(setTimeout(()=>setFrame(f),hop*hopTime+hopTime*t)));
      });
    else if(match.skin!=='gogo')
      [[0,1],[.12,2],[.22,3],[.32,4],[.46,5],[.60,6],[.72,7],[.82,2],[.91,1],[1,0]].forEach(([t,f])=>
        timers.current.push(setTimeout(()=>setFrame(f),duration*t)));
    const targets=Array.from({length:hops},(_,index)=>({
      x:(hopper.fromX+(hopper.x-hopper.fromX)*(index+1)/hops)*tile,
      y:(hopper.fromY+(hopper.y-hopper.fromY)*(index+1)/hops)*tile,
    }));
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
    motion.start();
    return()=>{timers.current.forEach(clearTimeout);motion.stop()};
  },[hopper.serial,hopper.x,hopper.y,hopper.fromX,hopper.fromY,match.skin,tile,phase,positionX,positionY,height]);
  const atlas=characterJumpAtlases[match.skin];
  const frames=spriteFrames[match.skin as keyof typeof spriteFrames]??spriteFrames.david;
  const avatarW=tile*1.12,avatarH=tile*1.30;
  const dx=(hopper.x-hopper.fromX)*tile,dy=(hopper.y-hopper.fromY)*tile;
  const distance=Math.abs(hopper.x-hopper.fromX)+Math.abs(hopper.y-hopper.fromY);
  const lift=tile*(distance>=4?.85:.6);
  const trail=distance>=4&&hopper.serial>0;
  const squash=[0,.12,.24,.58,.82,.91,1];
  return <>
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
        {translateY:idle.interpolate({inputRange:[0,1],outputRange:[0,-tile*.025]})},
        {scaleX:phase.interpolate({inputRange:squash,outputRange:[1,1.1,.97,.97,1,1.13,1]})},
        {scaleY:phase.interpolate({inputRange:squash,outputRange:[1,.83,1.08,1.06,1,.79,1]})},
        {rotate:phase.interpolate({inputRange:[0,.18,.45,.76,.9,1],outputRange:dx<0?
          ['0deg','4deg','6deg','-2deg','0deg','0deg']:['0deg','-4deg','-6deg','2deg','0deg','0deg']})},
      ]}}>
        {(atlas||match.skin==='david')?<View style={{width:avatarW,height:avatarH,overflow:'hidden',
          transform:[{scaleX:dx<0?-1:1}]}}>
          <Image source={atlas??images.hero_david_jump_v2} resizeMode="stretch" style={{position:'absolute',
            width:avatarW*2,height:avatarH*2,left:-(frame%2)*avatarW,
            top:-Math.floor(frame/2)*avatarH}}/>
        </View>:<Image source={frames[match.skin==='gogo'?0:frame]}
          resizeMode="contain" style={{width:'100%',height:'100%',
          transform:[{scaleX:dx<0?-1:1}]}}/>}
      </Animated.View>
    </Animated.View>
  </>;
}

export default function MatchScreen(){
  const {state,dispatch}=useGame(),match=state.match;
  const [flagMode,setFlagMode]=useState(false),[zoom,setZoom]=useState(1);
  const pinchDistance=useRef<number|null>(null);
  const [buddyFloat]=useState(()=>new Animated.Value(0));
  useEffect(()=>{
    const motion=Animated.loop(Animated.sequence([
      Animated.timing(buddyFloat,{toValue:1,duration:1350,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.timing(buddyFloat,{toValue:0,duration:1350,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
    ]));
    motion.start();return()=>motion.stop();
  },[buddyFloat]);
  const open=useCallback((x:number,y:number)=>dispatch({type:'reveal',x,y}),[dispatch]);
  const flag=useCallback((x:number,y:number)=>dispatch({type:'flag',x,y}),[dispatch]);
  useEffect(()=>{if(state.ready&&!match)router.replace('/')},[state.ready,match]);
  if(!match) return <Scene>{s=><Label s={s} text="Loading board…" x={30} y={450} w={375} h={50}/>}</Scene>;
  const boardIsland=match.mode==='journey'?match.island:state.profile.selectedBoard;
  const art=islandArt[boardIsland],tiles=tileArt[boardIsland];
  const bombImage=selectedBombArt(match.mode==='journey'?'obsidian':state.profile.selectedBomb);
  const flagImage=selectedFlagArt(match.mode==='journey'?'obsidian':state.profile.selectedFlag);
  const progress=Math.round(clearedFraction(match)*100);
  const rivalProgress=Math.round((match.rivalCleared??0)/(match.cols*match.rows-match.mines)*100);
  const buddySkin:CharacterId=match.skin==='gogo'?'david':'gogo';
  const time=`${String(Math.floor(match.time/60)).padStart(2,'0')}:${String(match.time%60).padStart(2,'0')}`;
  return <Scene background="#102a45">{s=>{
    const spaceW=427*s.sx,spaceH=780*s.sy;
    const tile=Math.min(spaceW/match.cols,spaceH/match.rows)*zoom;
    const boardW=tile*match.cols,boardH=tile*match.rows;
    const boardX=(s.width-boardW)/2,boardY=102*s.sy+(spaceH-boardH)/2;
    return <>
      <Art s={s} source={art.bg} x={0} y={0} w={435} h={975}/>
      <View style={[at(s,0,0,435,975),{backgroundColor:'#0c183860'}]}/>
      <Tap s={s} x={7} y={4} w={47} h={44} onPress={()=>{dispatch({type:'exit'});router.replace('/')}}>
        <Image source={images.gh_icon_back_gloss} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
      </Tap>
      <View style={[at(s,65,4,50,43),{borderRadius:15,borderWidth:2,borderColor:'#77eaff',
        backgroundColor:'#10345bdd',overflow:'hidden',alignItems:'center',justifyContent:'center'}]} pointerEvents="none">
        <CharacterAvatar id={match.skin} size={Math.min(46*s.sx,39*s.sy)}/>
      </View>
      <Label s={s} text="YOU" x={69} y={34} w={43} h={13} size={9} color="#c9f5ff"/>
      <Label s={s} text={time} x={152} y={8} w={131} h={35} size={20} color="#fff2bc"/>
      <View style={[at(s,315,4,50,43),{borderRadius:15,borderWidth:2,borderColor:'#ffd66d',
        backgroundColor:'#3a2356dd',overflow:'hidden',alignItems:'center',justifyContent:'center'}]} pointerEvents="none">
        <Animated.View style={{transform:[{translateY:buddyFloat.interpolate({
            inputRange:[0,1],outputRange:[0,-3*s.sy]})}]}}>
          <CharacterAvatar id={buddySkin} size={Math.min(46*s.sx,39*s.sy)}/>
        </Animated.View>
      </View>
      <Label s={s} text={match.mode==='ranked'?'BOT':'BUDDY'} x={316} y={34} w={48} h={13} size={9} color="#fff0c3"/>
      <Tap s={s} x={382} y={4} w={45} h={44} onPress={()=>router.push('/settings')}>
        <Image source={images.gh_icon_settings_gloss} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
      </Tap>
      <View style={[at(s,19,51,397,42),{backgroundColor:'#171529ec',borderColor:islands[boardIsland].glow,
        borderWidth:2,borderRadius:14,alignItems:'center',justifyContent:'center'}]}>
        <Text numberOfLines={1} style={{color:'white',fontWeight:'900',fontSize:(match.mode==='ranked'?11:13)*s.sx}}>
          {match.mode==='classic'?'CLASSIC':match.mode==='ranked'?'RANKED · BOT PRACTICE':
            `${islands[match.island].name.toUpperCase()} · ${match.stage}/30`}
          {'  '}· {match.mode==='ranked'?`YOU ${progress}% · BOT ${rivalProgress}%`:`${progress}%`} · ♥ {match.lives}
        </Text>
        <View style={{height:5,width:'93%',borderRadius:3,backgroundColor:'#34445c',overflow:'hidden'}}>
          <View style={{height:5,width:`${progress}%`,backgroundColor:islands[boardIsland].glow}}/>
        </View>
      </View>
      <View onTouchMove={event=>{
          const touches=event.nativeEvent.touches;
          if(touches.length<2)return;
          const distance=Math.hypot(touches[0].pageX-touches[1].pageX,touches[0].pageY-touches[1].pageY);
          if(pinchDistance.current!=null&&Math.abs(distance-pinchDistance.current)>3){
            const ratio=distance/pinchDistance.current;
            setZoom(old=>Math.max(.75,Math.min(1.8,old*ratio)));
          }
          pinchDistance.current=distance;
        }} onTouchEnd={()=>{pinchDistance.current=null}}
        {...({onWheel:(event:any)=>{
          event.preventDefault?.();
          const delta=event.nativeEvent?.deltaY??event.deltaY;
          setZoom(old=>Math.max(.75,Math.min(1.8,old+(delta<0?.08:-.08))));
        }} as any)}
        style={{position:'absolute',left:boardX,top:boardY,width:boardW,height:boardH,
        borderColor:islands[boardIsland].glow,borderWidth:2,borderRadius:7,
        backgroundColor:'#101b2c',overflow:'hidden',shadowColor:islands[boardIsland].glow,
        shadowOpacity:.7,shadowRadius:10,elevation:8}}>
        <View style={{flexDirection:'row',flexWrap:'wrap',width:boardW,height:boardH}}>
          {match.cells.map(cell=><Tile key={`${cell.x}_${cell.y}`} cell={cell} size={tile}
            closed={tiles.closed} opened={tiles.opened} flagImage={flagImage} bombImage={bombImage}
            onOpen={open} onFlag={flag} flagMode={flagMode}/>)}
        </View>
        {match.hopper.serial>0&&<ImpactTile key={match.hopper.serial}
          cell={match.cells[match.hopper.y*match.cols+match.hopper.x]}
          tile={tile} closed={tiles.closed} glow={islands[boardIsland].glow}
          duration={jumpImpactDelay(Math.abs(match.hopper.x-match.hopper.fromX)+
            Math.abs(match.hopper.y-match.hopper.fromY))}/>}
        <Jumper match={match} tile={tile}/>
      </View>
      <View style={[at(s,9,889,417,75),{borderRadius:21,borderWidth:2,borderColor:islands[boardIsland].glow,
        backgroundColor:'#151429ee',flexDirection:'row',justifyContent:'space-around',alignItems:'center'}]}>
        <Pressable onPress={()=>setFlagMode(!flagMode)} style={{alignItems:'center',opacity:flagMode?1:.72}}>
          <Image source={images.gh_obsidian_flag} resizeMode="contain" style={{width:37*s.sx,height:39*s.sy}}/>
          <Text style={{color:flagMode?'#ffdc58':'white',fontSize:10*s.sx,fontWeight:'900'}}>FLAG</Text>
        </Pressable>
        {([['life','♥ +1'],['reveal','4 TILES'],['mark','BOMB']] as [Bonus,string][]).map(([power,title])=><Pressable key={power}
          disabled={!match.bonuses.includes(power)||match.used.includes(power)||match.ended}
          onPress={()=>dispatch({type:'power',power})} style={{alignItems:'center',opacity:match.bonuses.includes(power)&&!match.used.includes(power)?.95:.35}}>
          <Image source={power==='life'?images.gh_obsidian_power_life:
            power==='reveal'?images.gh_obsidian_power_reveal_four:images.gh_obsidian_bomb}
            resizeMode="contain" style={{width:33*s.sx,height:35*s.sy}}/>
          <Text style={{color:'white',fontSize:9*s.sx,fontWeight:'900'}}>{title}</Text>
        </Pressable>)}
      </View>
      {match.ended&&<View style={[at(s,37,339,361,245),{borderWidth:3,borderColor:'#ffdf62',
        backgroundColor:'#102a51f5',borderRadius:25,padding:18,alignItems:'center',justifyContent:'center'}]}>
        <Text style={{fontWeight:'900',fontSize:28,color:'#fff0b7'}}>{match.victory?'VICTORY!':'GAME OVER'}</Text>
        <Text style={{color:'white',fontWeight:'800',fontSize:16,marginVertical:12}}>Score {match.score} · {time}</Text>
        <Text style={{color:'#bceeff',fontWeight:'800',textAlign:'center',marginBottom:18}}>{state.message}</Text>
        <Pressable onPress={()=>{dispatch({type:'exit'});router.replace(match.mode==='journey'?'/journey':'/')}}
          style={{backgroundColor:'#ffd622',borderRadius:13,paddingHorizontal:35,paddingVertical:11}}>
          <Text style={{fontWeight:'900',color:'#4a2b17'}}>CONTINUE</Text>
        </Pressable>
      </View>}
    </>;
  }}</Scene>;
}
