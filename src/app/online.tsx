import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Animated, Easing, Image, Platform, View} from 'react-native';
import {Text} from '../ui/language';
import {router, useLocalSearchParams} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {Bonus} from '../game/catalog';
import {useGame} from '../game/store';
import {gameFonts} from '../ui/fonts';
import {images,islandArt} from '../game/assets';
import {selectedBombArt,selectedFlagArt} from '../game/equipment';
import {duoAvailable,getDuoSocket,leaveDuo} from '../game/duoSocket';

const allowed:Bonus[]=['life','reveal','mark'];
export default function Online(){
  const {mode,bonuses:rawBonuses}=useLocalSearchParams<{mode?:string;bonuses?:string}>();
  const {state,dispatch}=useGame();
  const started=useRef(false);
  const [pulse]=useState(()=>new Animated.Value(0));
  const [spin]=useState(()=>new Animated.Value(0));
  const [waiting,setWaiting]=useState(0);
  const [connectionError,setConnectionError]=useState('');
  const selected=useMemo(()=>String(rawBonuses??'').split(',').filter((id):id is Bonus=>
    allowed.includes(id as Bonus)),[rawBonuses]);
  const isRanked=mode==='ranked',isDuo=mode==='2v2';
  const isCompetitive=isRanked||isDuo;
  const startBot=useCallback(()=>{
    if(started.current||!isRanked)return;
    started.current=true;
    dispatch({type:'start',mode:'ranked',island:0,stage:1,
      difficulty:'medium',bonuses:selected});
    router.replace('/match');
  },[dispatch,isRanked,selected]);
  useEffect(()=>{
    if(!isRanked)return;
    const timer=setTimeout(startBot,10000);
    return()=>clearTimeout(timer);
  },[isRanked,startBot]);
  useEffect(()=>{
    if(!isDuo||!duoAvailable())return;
    const socket=getDuoSocket();if(!socket)return;
    const join=()=>socket.emit('queue:join',{code:state.profile.playerCode,
      name:state.profile.displayName,skin:state.profile.selectedSkin,
      rating:state.profile.rankedRating});
    const status=(value:{waiting:number})=>setWaiting(value.waiting);
    const begin=()=>{started.current=true;router.replace('/duo-match')};
    const error=(value:Error)=>setConnectionError(value.message||'Connection unavailable');
    socket.on('connect',join);socket.on('queue:status',status);
    socket.on('match:start',begin);socket.on('connect_error',error);
    if(socket.connected)join();else socket.connect();
    return()=>{socket.off('connect',join);socket.off('queue:status',status);
      socket.off('match:start',begin);socket.off('connect_error',error);
      if(!started.current)leaveDuo();};
  },[isDuo,state.profile.playerCode,state.profile.displayName,
    state.profile.selectedSkin,state.profile.rankedRating]);
  useEffect(()=>{
    if(!isCompetitive)return;
    const loop=Animated.loop(Animated.sequence([
      Animated.timing(pulse,{toValue:1,duration:900,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.timing(pulse,{toValue:0,duration:900,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
    ]));loop.start();return()=>loop.stop();
  },[isCompetitive,pulse]);
  useEffect(()=>{
    if(!isCompetitive)return;
    let cancelled=false;
    let rotation:Animated.CompositeAnimation|undefined;
    const next=()=>{
      spin.setValue(0);
      rotation=Animated.timing(spin,{toValue:1,duration:1250,
        easing:Easing.linear,useNativeDriver:Platform.OS!=='web'});
      rotation.start(({finished})=>{if(finished&&!cancelled)next()});
    };
    next();
    return()=>{cancelled=true;rotation?.stop()};
  },[isCompetitive,spin]);
  if(isCompetitive){
    const art=islandArt[state.profile.selectedBoard];
    return <Page title={isDuo?'Finding 2v2 players':'Preparing practice match'} active="Play">
      <Panel style={{alignItems:'center',paddingVertical:22}}>
        <View style={{width:132,height:132,alignItems:'center',justifyContent:'center'}}>
          <Animated.View style={{position:'absolute',width:119,height:119,borderRadius:60,
            borderWidth:5,borderColor:'#67e8ed55',borderTopColor:'#fff0a1',
            borderRightColor:'#ffd13f',shadowColor:'#ffe27c',shadowOpacity:.8,
            shadowRadius:13,transform:[{rotate:spin.interpolate({inputRange:[0,1],
              outputRange:['0deg','360deg']})}]}}>
            <View style={{position:'absolute',left:49,top:-9,width:13,height:13,
              borderRadius:7,backgroundColor:'#fff6b2',borderWidth:2,
              borderColor:'#e99e32',shadowColor:'#fff2a3',shadowOpacity:1,
              shadowRadius:8}}/>
          </Animated.View>
          <Animated.View style={{width:94,height:94,borderRadius:47,borderWidth:2,
            borderColor:'#fff1ae',alignItems:'center',justifyContent:'center',
            backgroundColor:'#0c4b80',opacity:pulse.interpolate({inputRange:[0,1],
              outputRange:[.8,1]})}}>
            <Animated.Image source={images.ui_icon_loading_v3} resizeMode="contain"
              style={{width:79,height:79,transform:[{rotate:spin.interpolate({
                inputRange:[0,1],outputRange:['0deg','360deg']})}]}}/>
          </Animated.View>
        </View>
        <Text style={[txt(23,'#fff0bb'),{fontFamily:gameFonts.display,marginTop:18,textAlign:'center'}]}>
          {isDuo?'2v2 Team Match':'Ranked 1v1'}</Text>
        <Text style={{color:'#d8f6ff',fontFamily:gameFonts.body,textAlign:'center',marginTop:8}}>
          {isDuo?duoAvailable()?`Players found: ${waiting}/4 · waiting for 4 real players`:
            'Online 2v2 needs the game server.':'Preparing the arena…'}</Text>
        {!!connectionError&&<Text style={{color:'#ffd1a6',textAlign:'center',marginTop:7}}>
          {connectionError}</Text>}
        <View style={{width:'100%',height:180,borderRadius:17,overflow:'hidden',marginTop:18,
          borderWidth:2,borderColor:'#83eaf1'}}>
          <Image source={art.bg} style={{width:'100%',height:'100%',position:'absolute'}} resizeMode="cover"/>
          <Image source={art.island} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
        </View>
        <Text style={[txt(15,'#fff0bb'),{marginTop:12,fontFamily:gameFonts.bold}]}>YOUR LOADOUT</Text>
        <View style={{flexDirection:'row',alignItems:'center',gap:18,marginTop:8}}>
          <Image source={selectedBombArt(state.profile.selectedBomb)} style={{width:57,height:57}} resizeMode="contain"/>
          <Image source={selectedFlagArt(state.profile.selectedFlag)} style={{width:57,height:57}} resizeMode="contain"/>
        </View>
        <Animated.Text style={{color:'#ffe8a4',fontFamily:gameFonts.bold,fontSize:13,
          marginTop:18,opacity:pulse.interpolate({inputRange:[0,1],outputRange:[.45,1]})}}>
          {isDuo?'MATCH STARTS WHEN ALL FOUR JOIN':'MATCH IS STARTING'}
        </Animated.Text>
      </Panel>
      <Pill title="CANCEL" kind="cream" onPress={()=>{if(isDuo)leaveDuo();router.replace('/')}}
        style={{height:45,marginTop:10}}/>
    </Page>;
  }
  return <Page title="Room Match" active="Play">
    <Panel><Text style={txt(21)}>Room matchmaking</Text>
      <Text style={{color:'#d9eefa',lineHeight:21,marginTop:12}}>
        Room play needs a match server to pair players and keep boards in sync.</Text>
    </Panel>
    <Pill title="PLAY CLASSIC NOW" onPress={()=>router.replace('/setup?mode=classic')}
      style={{height:51,marginTop:6}}/>
  </Page>;
}
