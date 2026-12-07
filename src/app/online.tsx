import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Animated, Easing, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {router, useLocalSearchParams} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {Bonus} from '../game/catalog';
import {useGame} from '../game/store';
import {gameFonts} from '../ui/fonts';

const allowed:Bonus[]=['life','reveal','mark'];
export default function Online(){
  const {mode,bonuses:rawBonuses}=useLocalSearchParams<{mode?:string;bonuses?:string}>();
  const {dispatch}=useGame();
  const [elapsed,setElapsed]=useState(0);
  const started=useRef(false);
  const [pulse]=useState(()=>new Animated.Value(0));
  const selected=useMemo(()=>String(rawBonuses??'').split(',').filter((id):id is Bonus=>
    allowed.includes(id as Bonus)),[rawBonuses]);
  const startBot=useCallback(()=>{
    if(started.current)return;
    started.current=true;
    dispatch({type:'start',mode:'ranked',island:0,stage:1,difficulty:'medium',bonuses:selected});
    router.replace('/match');
  },[dispatch,selected]);
  useEffect(()=>{
    if(mode!=='ranked')return;
    const timer=setInterval(()=>setElapsed(value=>Math.min(10,value+1)),1000);
    return()=>clearInterval(timer);
  },[mode]);
  useEffect(()=>{if(mode==='ranked'&&elapsed>=10)startBot()},[elapsed,mode,startBot]);
  useEffect(()=>{
    if(mode!=='ranked')return;
    const loop=Animated.loop(Animated.sequence([
      Animated.timing(pulse,{toValue:1,duration:900,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.timing(pulse,{toValue:0,duration:900,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
    ]));loop.start();return()=>loop.stop();
  },[mode,pulse]);

  if(mode==='ranked')return <Page title="Finding rival" active="Play">
    <Panel style={{alignItems:'center',paddingVertical:35}}>
      <Animated.View style={{width:116,height:116,borderRadius:58,borderWidth:3,borderColor:'#ffe58d',
        alignItems:'center',justifyContent:'center',backgroundColor:'#0c4b80',
        opacity:pulse.interpolate({inputRange:[0,1],outputRange:[.66,1]}),
        transform:[{scale:pulse.interpolate({inputRange:[0,1],outputRange:[.94,1.04]})}]}}>
        <Text style={{fontSize:54,color:'#fff1be'}}>♛</Text>
      </Animated.View>
      <Text style={[txt(23,'#fff0bb'),{fontFamily:gameFonts.display,marginTop:23,textAlign:'center'}]}>Ranked 1v1</Text>
      <Text style={{color:'#d8f6ff',fontFamily:gameFonts.body,textAlign:'center',marginTop:8}}>
        Preparing your opponent…</Text>
      <View style={{height:13,width:'90%',borderRadius:8,backgroundColor:'#071a3a',overflow:'hidden',
        borderWidth:1,borderColor:'#ffd889',marginTop:24}}>
        <LinearGradient colors={['#ffe893','#ffc52b','#8deeff']}
          style={{height:'100%',width:`${Math.min(100,elapsed*10)}%`}}/>
      </View>
      <Text style={{color:'#ffe9a6',fontFamily:gameFonts.bold,marginTop:11}}>
        {Math.max(0,10-elapsed)}s until bot match</Text>
    </Panel>
    <Panel>
      <Text style={txt(16,'#fff0be')}>Practice bot fallback</Text>
      <Text style={{color:'#d5e8ef',fontFamily:gameFonts.body,lineHeight:21,marginTop:7}}>
        Live pairing needs a match server. A local bot match begins automatically after 10 seconds.
      </Text>
    </Panel>
    <Pill title="PLAY BOT NOW" onPress={startBot} style={{height:51,marginTop:6}}/>
    <Pill title="CANCEL" kind="cream" onPress={()=>router.replace('/')}
      style={{height:45,marginTop:10}}/>
  </Page>;

  const title=mode==='2v2'?'2v2':'Room Match';
  return <Page title={title} active="Play">
    <Panel><Text style={txt(21)}>{title} matchmaking</Text>
      <Text style={{color:'#d9eefa',lineHeight:21,marginTop:12}}>This mode needs a match server to pair players and keep boards in sync.</Text>
    </Panel>
    <Pill title="PLAY CLASSIC NOW" onPress={()=>router.replace('/setup?mode=classic')}
      style={{height:51,marginTop:6}}/>
  </Page>;
}
