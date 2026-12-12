import React, {useEffect, useRef, useState} from 'react';
import {Animated, Image, Pressable, Switch, Text as NativeText, View} from 'react-native';
import {Text} from '../ui/language';
import {router} from 'expo-router';
import {Art, Label, Scene, at} from '../ui/Design';
import {images, islandArt, tileArt} from '../game/assets';
import {useGame} from '../game/store';
import {DuoSnapshot,getDuoSocket,latestDuoSnapshot,leaveDuo} from '../game/duoSocket';
import {CharacterAvatar} from '../ui/CharacterArt';
import {selectedBombArt,selectedFlagArt} from '../game/equipment';
import {islands} from '../game/catalog';
import {gameFonts} from '../ui/fonts';

const numberColors=['','#55d9ff','#a5f572','#ffe073','#ff9a6c','#d9a1ff','#ff7394'];
const boardFrames=[images.board_frame_meadow_v3_edgefit,images.board_frame_magma_v4_edgefit,
  images.board_frame_georgia_edgefit,images.board_frame_frost_v4_edgefit,
  images.board_frame_amethyst_v4_edgefit,
  images.board_frame_coral_v4_edgefit,images.board_frame_sahara_v4_edgefit,
  images.board_frame_sakura_v3_edgefit,images.board_frame_storm_v3_edgefit,
  images.board_frame_amber_v3_edgefit,images.board_frame_celestial_v3_edgefit,
  images.board_frame_mycelium_edgefit,
  images.board_frame_clockwork_edgefit,images.board_frame_cloud_edgefit];

export default function DuoMatch(){
  const {state,dispatch}=useGame(),p=state.profile;
  const [snapshot,setSnapshot]=useState<DuoSnapshot|null>(latestDuoSnapshot());
  const [clockNow,setClockNow]=useState(Date.now);
  const [flagMode,setFlagMode]=useState(false),[showSettings,setShowSettings]=useState(false);
  const [confirmLeave,setConfirmLeave]=useState(false);
  const socket=getDuoSocket();
  const zoom=useRef(new Animated.Value(1)).current,zoomValue=useRef(1);
  const pan=useRef(new Animated.ValueXY()).current,panValue=useRef({x:0,y:0});
  const lastTouch=useRef<{x:number;y:number;distance:number|null}|null>(null);
  const dragged=useRef(false);
  useEffect(()=>{
    const onState=(value:DuoSnapshot)=>setSnapshot(value);
    socket?.on('match:state',onState);
    return()=>{socket?.off('match:state',onState)};
  },[socket]);
  useEffect(()=>{
    if(!snapshot?.ended)return;
    dispatch({type:'recordDuo',roomId:snapshot.roomId,
      won:snapshot.winner==='own'?true:snapshot.winner==='rival'?false:null,
      ownScore:snapshot.scores.own,rivalScore:snapshot.scores.rival});
  },[snapshot?.ended,snapshot?.roomId,snapshot?.winner,
    snapshot?.scores.own,snapshot?.scores.rival,dispatch]);
  useEffect(()=>{
    if(!snapshot?.startsAt)return;
    const startsAt=snapshot.startsAt;
    const timer=setInterval(()=>{const now=Date.now();setClockNow(now);
      if(now>startsAt+380)clearInterval(timer)},100);
    return()=>clearInterval(timer);
  },[snapshot?.startsAt]);
  const changeZoom=(next:number)=>{zoomValue.current=Math.max(1,Math.min(2.1,next));
    zoom.setValue(zoomValue.current);
    if(zoomValue.current===1){panValue.current={x:0,y:0};pan.setValue({x:0,y:0})}
  };
  const leave=()=>{leaveDuo();router.replace('/')};
  const boardIsland=p.selectedBoard,art=islandArt[boardIsland],tiles=tileArt[boardIsland];
  const flagArt=selectedFlagArt(p.selectedFlag),bombArt=selectedBombArt(p.selectedBomb);
  return <Scene background="#071f3d">{s=>{
    const tile=Math.min(405*s.sx/(snapshot?.cols||14),770*s.sy/(snapshot?.rows||26));
    const width=tile*(snapshot?.cols||14),height=tile*(snapshot?.rows||26);
    return <>
      <Art s={s} source={art.bg} x={0} y={0} w={435} h={975}/>
      <View style={[at(s,0,0,435,975),{backgroundColor:'#0718308a'}]}/>
      <Image source={boardFrames[boardIsland]} resizeMode="stretch" pointerEvents="none"
        style={{position:'absolute',left:0,
          top:84*s.sy,width:s.width,height:834*s.sy}}/>
      <Pressable onPress={()=>setConfirmLeave(true)} style={[at(s,9,7,42,42),{
        alignItems:'center',justifyContent:'center'}]}>
        <Image source={images.ui_icon_back_v3} resizeMode="contain"
          style={{width:'100%',height:'100%'}}/>
      </Pressable>
      <Label s={s} text={snapshot?`${Math.floor(snapshot.seconds/60)}:${String(snapshot.seconds%60).padStart(2,'0')}`:'ROOM'}
        x={162} y={9} w={110} h={35} size={21} color="#fff0bc"/>
      <Pressable onPress={()=>setShowSettings(true)} style={at(s,385,7,42,42)}>
        <Image source={images.ui_icon_settings_v3} resizeMode="contain" style={{width:'100%',height:'100%'}}/>
      </Pressable>
      <View style={[at(s,13,52,409,48),{backgroundColor:'#112b50e9',borderWidth:2,
        borderColor:islands[boardIsland].glow,borderRadius:15,flexDirection:'row',
        alignItems:'center',justifyContent:'space-around'}]}>
        {snapshot?(['rival','own'] as const).map(team=><View key={team}
          style={{flexDirection:'row',alignItems:'center',gap:4}}>
          {snapshot.players.filter(player=>player.team===team).map(player=><View key={player.code}
            style={{width:28*s.sx,height:28*s.sy,overflow:'hidden',borderRadius:9,
              borderWidth:1,borderColor:team==='own'?'#80f3e8':'#ffc57c'}}>
            <CharacterAvatar id={player.skin as any} size={27*s.sx}/>
          </View>)}
          <Text style={{color:team==='own'?'#aefff1':'#ffe4bb',fontSize:10*s.sx,
            fontFamily:gameFonts.bold}}>{team==='own'?'YOU':'RIVAL'} {snapshot.scores[team]}</Text>
        </View>):<Text style={{color:'white'}}>Connecting players…</Text>}
      </View>
      <View style={[at(s,8,118,419,770),{overflow:'hidden'}]}
        onTouchStart={event=>{
          const t=event.nativeEvent.touches;
          lastTouch.current=t.length>=2?{x:0,y:0,distance:Math.hypot(
            t[0].pageX-t[1].pageX,t[0].pageY-t[1].pageY)}:
            {x:t[0]?.pageX||0,y:t[0]?.pageY||0,distance:null};
          dragged.current=false;
        }}
        onTouchMove={event=>{
          const t=event.nativeEvent.touches,last=lastTouch.current;if(!last)return;
          if(t.length>=2){const distance=Math.hypot(t[0].pageX-t[1].pageX,
            t[0].pageY-t[1].pageY);
            if(last.distance)changeZoom(zoomValue.current*distance/last.distance);
            lastTouch.current={x:0,y:0,distance};dragged.current=true;
          }else if(t.length===1&&zoomValue.current>1&&last.distance===null){
            const dx=t[0].pageX-last.x,dy=t[0].pageY-last.y;
            const maxX=(width*zoomValue.current-419*s.sx)/2;
            const maxY=(height*zoomValue.current-746*s.sy)/2;
            panValue.current={x:Math.max(-maxX,Math.min(maxX,panValue.current.x+dx)),
              y:Math.max(-maxY,Math.min(maxY,panValue.current.y+dy))};
            pan.setValue(panValue.current);
            lastTouch.current={x:t[0].pageX,y:t[0].pageY,distance:null};
            if(Math.abs(dx)+Math.abs(dy)>2)dragged.current=true;
          }
        }}
        onTouchEnd={()=>{lastTouch.current=null}}
        {...({onWheel:(event:any)=>{event.preventDefault?.();
          const delta=event.nativeEvent?.deltaY??event.deltaY;
          changeZoom(zoomValue.current+(delta<0?.14:-.14));}} as any)}>
        {snapshot&&<Animated.View style={{position:'absolute',left:(419*s.sx-width)/2,
          top:(770*s.sy-height)/2,width,height,flexDirection:'row',flexWrap:'wrap',
          backgroundColor:'#10283d',transform:[{translateX:pan.x},{translateY:pan.y},{scale:zoom}]}}>
          {snapshot.cells.map(cell=><Pressable key={`${cell.x}:${cell.y}`}
            onPress={()=>{if(!dragged.current)socket?.emit(flagMode?'match:flag':'match:reveal',
              {x:cell.x,y:cell.y});dragged.current=false}}
            onLongPress={()=>socket?.emit('match:flag',{x:cell.x,y:cell.y})}
            delayLongPress={330}
            {...({onContextMenu:(event:any)=>{event.preventDefault?.();
              socket?.emit('match:flag',{x:cell.x,y:cell.y})}} as any)}
            style={{width:tile,height:tile,alignItems:'center',justifyContent:'center'}}>
            <Image source={cell.status==='revealed'?tiles.opened:tiles.closed}
              resizeMode="stretch" style={{position:'absolute',width:tile,height:tile}}/>
            {boardIsland===6&&cell.status==='revealed'&&<View pointerEvents="none"
              style={{position:'absolute',width:tile-2,height:tile-2,
                borderRadius:Math.max(2,tile*.12),backgroundColor:'#f4e9de',
                borderColor:'#b67c89',borderWidth:1}}/>}
            {cell.status==='flagged'&&<Image source={flagArt} resizeMode="contain"
              style={{width:tile*.85,height:tile*.85}}/>}
            {cell.exploded&&<Image source={bombArt} resizeMode="contain"
              style={{width:tile*.9,height:tile*.9}}/>}
            {cell.status==='revealed'&&!cell.exploded&&cell.count>0&&<NativeText
              style={{fontSize:Math.max(10,tile*.54),fontFamily:gameFonts.bold,
                color:numberColors[Math.min(cell.count,6)],textShadowColor:'#061124',
                textShadowRadius:2}}>{cell.count}</NativeText>}
          </Pressable>)}
          {!snapshot.progress.centerUnlocked&&<View pointerEvents="none" style={{position:'absolute',
            left:0,top:10*tile,width,height:6*tile,backgroundColor:'#07152bb9',
            justifyContent:'center',alignItems:'center',borderColor:'#ffcf76',borderWidth:1}}>
            <Text style={{color:'#fff0b5',fontFamily:gameFonts.bold,fontSize:12*s.sx}}>
              CLEAR 75% OF YOUR ZONE</Text>
          </View>}
          {!snapshot.progress.rivalUnlocked&&<View pointerEvents="none" style={{position:'absolute',
            left:0,top:0,width,height:10*tile,backgroundColor:'#07152b9e',
            justifyContent:'center',alignItems:'center',borderBottomWidth:2,borderColor:'#ffc2ce'}}>
            <Text style={{color:'#fff0c5',fontFamily:gameFonts.bold,fontSize:12*s.sx}}>
              {snapshot.progress.centerUnlocked?'CLEAR 75% OF SHARED ZONE':'RIVAL ZONE LOCKED'}</Text>
          </View>}
        </Animated.View>}
      </View>
      <View style={[at(s,10,875,415,90),{borderRadius:18,borderWidth:2,
        borderColor:islands[boardIsland].glow,backgroundColor:'#102345ee',
        flexDirection:'row',alignItems:'center',justifyContent:'space-around'}]}>
        <Pressable onPress={()=>setFlagMode(!flagMode)} style={{alignItems:'center'}}>
          <Image source={flagArt} resizeMode="contain" style={{width:39,height:40}}/>
          <Text style={{color:flagMode?'#ffe177':'#e1f6fa',fontSize:10,
            fontFamily:gameFonts.bold}}>FLAG {flagMode?'ON':'OFF'}</Text>
        </Pressable>
        <View style={{alignItems:'center',flex:1}}>
          <Text style={{color:'#fff1c2',fontSize:11*s.sx,fontFamily:gameFonts.bold}}>
            ♥ {snapshot?.attempts.own??3} · SHARED {Math.round((snapshot?.progress.center??0)*100)}%</Text>
          <Text style={{color:'#b6eaf4',fontSize:10*s.sx,textAlign:'center'}}>
            Pinch with two fingers or scroll to zoom · drag to move</Text>
        </View>
      </View>
      {!snapshot&&<Label s={s} text="Loading private match…" x={25} y={455} w={385} h={48}/>}
      {snapshot?.ended&&<View style={[at(s,37,343,361,237),{borderRadius:24,
        borderWidth:3,borderColor:'#ffe5a0',backgroundColor:'#0b2b52f7',
        alignItems:'center',justifyContent:'center',padding:20}]}>
        <Text style={{color:'#fff0b6',fontSize:27,fontFamily:gameFonts.display}}>
          {snapshot.winner==='own'?'TEAM VICTORY':snapshot.winner==='rival'?'TEAM DEFEAT':'DRAW'}</Text>
        <Text style={{color:'#d9f8fa',marginVertical:12}}>
          Your team {snapshot.scores.own} · Rivals {snapshot.scores.rival}</Text>
        <Pressable onPress={leave} style={{backgroundColor:'#ffcf45',borderRadius:13,
          paddingHorizontal:25,paddingVertical:10}}><Text style={{fontFamily:gameFonts.bold,
          color:'#573513'}}>CONTINUE</Text></Pressable>
      </View>}
      {snapshot?.startsAt&&clockNow<snapshot.startsAt+380&&<View
        style={[at(s,0,0,435,975),{backgroundColor:'#071c3899',
          alignItems:'center',justifyContent:'center'}]}>
        <Text style={{fontFamily:gameFonts.display,color:'#fff0ae',fontSize:22*s.sx,
          textAlign:'center',maxWidth:405*s.sx,marginBottom:6}}>
          {snapshot.players.filter(player=>player.team==='own').map(player=>player.name).join(' + ')}
          {' VS '}
          {snapshot.players.filter(player=>player.team==='rival').map(player=>player.name).join(' + ')}
        </Text>
        <Text style={{fontFamily:gameFonts.bold,color:'#bfeff6',fontSize:14*s.sx,
          textAlign:'center',maxWidth:405*s.sx,marginBottom:23}}>
          {snapshot.players.filter(player=>player.team==='own').map(player=>`${player.rating} RP`).join(' · ')}
          {'   VS   '}
          {snapshot.players.filter(player=>player.team==='rival').map(player=>`${player.rating} RP`).join(' · ')}
        </Text>
        <Text style={{fontFamily:gameFonts.display,color:'#fff0ae',
          fontSize:clockNow<snapshot.startsAt?88*s.sx:61*s.sx,
          textShadowColor:'#ffc436',textShadowRadius:17}}>
          {clockNow<snapshot.startsAt?
            Math.max(1,Math.ceil((snapshot.startsAt-clockNow)/1000)):'GO!'}</Text>
      </View>}
      {showSettings&&<View style={[at(s,0,0,435,975),{backgroundColor:'#061b37d9',
        justifyContent:'center',alignItems:'center'}]}>
        <View style={{width:340*s.sx,backgroundColor:'#103961',borderColor:'#ffe3a0',
          borderWidth:3,borderRadius:23,padding:20}}>
          <Text style={{color:'#fff0b5',fontSize:23,fontFamily:gameFonts.display,
            textAlign:'center'}}>MATCH SETTINGS</Text>
          <Text style={{color:'#c7e9f4',textAlign:'center',marginBottom:10}}>
            Online match keeps running.</Text>
          {([['Music','musicEnabled'],['Sound effects','soundEffectsEnabled'],
            ['Haptics','hapticsEnabled']] as const).map(([name,key])=><View key={key}
            style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',
              paddingVertical:8}}><Text style={{color:'white'}}>{name}</Text>
            <Switch value={p[key]} onValueChange={()=>dispatch({type:'toggleSetting',key})}/></View>)}
          <Pressable onPress={()=>setShowSettings(false)} style={{backgroundColor:'#ffd13c',
            padding:12,borderRadius:13,alignItems:'center',marginTop:10}}>
            <Text style={{color:'#56310f',fontFamily:gameFonts.bold}}>BACK TO MATCH</Text>
          </Pressable>
        </View>
      </View>}
      {confirmLeave&&<View style={[at(s,37,350,361,215),{borderWidth:3,
        borderColor:'#ffe4a0',borderRadius:23,backgroundColor:'#0a2a51f8',
        alignItems:'center',justifyContent:'center',padding:19}]}>
        <Text style={{fontFamily:gameFonts.display,color:'#fff0bb',fontSize:22}}>
          LEAVE {snapshot?.players.length===2?'1v1':'2v2'}?</Text>
        <Text style={{color:'#d4edf4',textAlign:'center',marginVertical:13}}>
          Your team loses if you disconnect.</Text>
        <View style={{flexDirection:'row',gap:12}}>
          <Pressable onPress={()=>setConfirmLeave(false)} style={{backgroundColor:'#1c9cbd',
            padding:10,borderRadius:12}}><Text style={{color:'white'}}>KEEP PLAYING</Text></Pressable>
          <Pressable onPress={leave} style={{backgroundColor:'#ffd13c',
            padding:10,borderRadius:12}}><Text style={{color:'#573513'}}>LEAVE</Text></Pressable>
        </View>
      </View>}
    </>;
  }}</Scene>;
}
