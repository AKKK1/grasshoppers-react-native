import React, {useEffect, useState} from 'react';
import {Animated, Image, ImageStyle, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {router} from 'expo-router';
import {Art, BottomNav, Hud, Label, Scene, Tap, at} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {maxIslandUnlocked} from '../game/catalog';
import {useGame} from '../game/store';
import {gameFonts} from '../ui/fonts';

const modes=[['Journey',images.gh_icon_journey],['Ranked',images.gh_icon_ranked],
  ['Classic',images.gh_icon_classic],['2v2',images.gh_icon_2v2]] as const;
export default function Home(){
  const {state}=useGame(),p=state.profile;
  const [mode,setMode]=useState(0),[float]=useState(()=>new Animated.Value(0));
  const [sway]=useState(()=>new Animated.Value(0));
  useEffect(()=>{
    const a=Animated.loop(Animated.sequence([
      Animated.timing(float,{toValue:1,duration:3800,useNativeDriver:true}),
      Animated.timing(float,{toValue:0,duration:3800,useNativeDriver:true})]));
    const b=Animated.loop(Animated.sequence([
      Animated.timing(sway,{toValue:1,duration:2800,useNativeDriver:true}),
      Animated.timing(sway,{toValue:0,duration:2800,useNativeDriver:true})]));
    a.start();b.start();return()=>{a.stop();b.stop()};
  },[float,sway]);
  const island=maxIslandUnlocked(p.completedStages),art=islandArt[island];
  const go=()=>mode===0?router.push('/journey'):mode===1?router.push('/setup?mode=ranked'):
    mode===2?router.push('/setup?mode=classic'):router.push('/online?mode=2v2');
  return <Scene background="#3dbbdf">{s=><>
    <Art s={s} source={art.bg} x={0} y={0} w={435} h={975}/>
    <Animated.Image source={art.island} resizeMode="contain" style={[at(s,64,269,308,322) as ImageStyle,
      {transform:[{translateY:float.interpolate({inputRange:[0,1],outputRange:[0,16*s.sy]})}]}]}/>
    <Animated.Image source={images.gh_home_balloon} resizeMode="contain" style={[at(s,22,238,132,161) as ImageStyle,
      {transform:[{translateY:sway.interpolate({inputRange:[0,1],outputRange:[0,10*s.sy]})},
        {rotate:sway.interpolate({inputRange:[0,1],outputRange:['-2deg','3deg']})}]}]}/>
    {[[73,446],[347,409],[309,575],[50,558]].map(([x,y],i)=><Animated.Text key={i} pointerEvents="none"
      style={[at(s,x,y,24,24),{color:i%2?'#fff9cf':'#ffe693',fontSize:18*s.sx,
        textShadowColor:'#ffffff',textShadowRadius:7,
        opacity:float.interpolate({inputRange:[0,.5,1],outputRange:i%2?[.15,.9,.15]:[.75,.18,.75]})}]}>✦</Animated.Text>)}
    <Hud s={s}/>
    <Tap s={s} x={17} y={109} w={401} h={70} onPress={()=>router.push('/season-pass')}
      style={{borderRadius:22,overflow:'hidden',borderWidth:3,borderColor:'#ffe27e',
        shadowColor:'#3f1359',shadowOpacity:.5,shadowRadius:8,elevation:7}}>
      <LinearGradient colors={['#eeb8ff','#9b33de','#421064']} style={{flex:1}}/>
      <View pointerEvents="none" style={{position:'absolute',left:12,right:12,top:3,height:2,backgroundColor:'#ffffffaa'}}/>
    </Tap>
    <Art s={s} source={images.gh_home_season_icon} x={28} y={115} w={72} h={61} fit="contain"/>
    <Label s={s} text="Season Pass" x={108} y={127} w={246} h={34} size={24}/>
    <Label s={s} text="›" x={363} y={127} w={29} h={33} size={31}/>
    {[[images.gh_icon_daily,'Daily','/rewards'],[images.gh_home_mystery_chest_v2,'Mystery','/rewards'],
      [images.gh_icon_events,'Events','/more']].map(([source,title,route],i)=><Tap key={title as string}
        s={s} x={125+i*100} y={189} w={94} h={69} onPress={()=>router.push(route as any)}
        style={{borderWidth:2,borderColor:'#ffe9a2',borderRadius:16,overflow:'hidden',
          alignItems:'center',justifyContent:'center',shadowColor:'#072247',shadowOpacity:.4,elevation:5}}>
        <LinearGradient colors={['#fffaf0','#ecf5ed','#9ce8ee']} style={{position:'absolute',width:'100%',height:'100%'}}/>
        <Image source={source as any} resizeMode="contain" style={{width:43*s.sx,height:40*s.sy}}/>
        <Text style={{fontSize:11*s.sx,fontWeight:'900',fontFamily:gameFonts.bold,color:'#143960'}}>{title as string}</Text>
      </Tap>)}
    <Art s={s} source={art.plate} x={33} y={549} w={368} h={105}/>
    <Tap s={s} x={32} y={548} w={369} h={105} onPress={()=>router.push('/journey')}/>
    <View style={[at(s,52,658,345,27),{backgroundColor:'#fff6d5',borderRadius:13,overflow:'hidden',borderWidth:2,borderColor:'#dca548',elevation:4}]}>
      <LinearGradient colors={['#52e7ee','#0a7ed7']} style={{height:'100%',width:`${Math.max(3,(p.completedStages%30)/30*100)}%`}}/>
    </View>
    <Label s={s} text={`${p.completedStages%30}/30`} x={135} y={659} w={170} h={25} size={16}/>
    {modes.map(([title,icon],i)=><Tap key={title} s={s} x={18+i*100} y={699} w={97} h={51}
      onPress={()=>setMode(i)} style={{borderRadius:16,overflow:'hidden',
        borderWidth:2,borderColor:mode===i?'#fff6b7':'#d7b47a',
        flexDirection:'row',alignItems:'center',justifyContent:'center',elevation:4}}>
      <LinearGradient colors={mode===i?['#fff3ac','#ffd426','#e79d0e']:['#fffdf4','#f3e5ca','#dfc596']}
        style={{position:'absolute',width:'100%',height:'100%'}}/>
      <Image source={icon} style={{width:22*s.sx,height:24*s.sy}} resizeMode="contain"/>
      <Text style={{fontSize:12*s.sx,fontWeight:'900',fontFamily:gameFonts.bold,color:'#4c2d1b'}}>{title}</Text>
    </Tap>)}
    <Tap s={s} x={24} y={765} w={387} h={75} onPress={go}
      style={{borderRadius:29,overflow:'hidden',borderWidth:3,borderColor:'#fff7bd',elevation:9,
        shadowColor:'#a6570c',shadowOpacity:.6,shadowRadius:10}}>
      <LinearGradient colors={['#fffbd2','#ffe638','#ffbe05','#e89b0b']} style={{flex:1,justifyContent:'center',alignItems:'center'}}>
        <View pointerEvents="none" style={{position:'absolute',top:3,left:20,right:20,height:2,backgroundColor:'#ffffffbc'}}/>
        <Text style={{fontWeight:'900',fontFamily:gameFonts.display,fontSize:33*s.sx,color:'#45270d'}}>▷  PLAY</Text>
      </LinearGradient>
    </Tap>
    {[[25,'Create room'],[229,'Join by code']].map(([x,title])=><Tap key={title as string}
      s={s} x={x as number} y={849} w={181} h={43} onPress={()=>router.push('/online?mode=room')}
      style={{borderRadius:15,overflow:'hidden',borderWidth:2,borderColor:'#fff0b6',justifyContent:'center',elevation:4}}>
      <LinearGradient colors={['#65d7ef','#138fd0','#0753a1']} style={{position:'absolute',width:'100%',height:'100%'}}/>
      <Text style={{textAlign:'center',color:'white',fontWeight:'900',fontFamily:gameFonts.bold,fontSize:16*s.sx}}>{title}</Text>
    </Tap>)}
    <BottomNav s={s}/>
  </>}</Scene>;
}
