import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Image, ImageStyle, Pressable, View} from 'react-native';
import {Text} from '../ui/language';
import {router} from 'expo-router';
import {LinearGradient} from 'expo-linear-gradient';
import {Art, BottomNav, Hud, Label, Scene, SceneSize, Tap, at} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {canEnterStage, islands, currentJourneyIsland} from '../game/catalog';
import {islandCollectibleRewards} from '../game/islandRewards';
import {useGame} from '../game/store';
import {gameFonts} from '../ui/fonts';

function StageMarker({s,x,y,stage,available,passed,stars,glow,pulse,onPress}:{
  s:SceneSize;x:number;y:number;
  stage:number;available:boolean;passed:boolean;stars:number;glow:string;
  pulse:Animated.Value;onPress:()=>void}){
  const current=available&&!passed;
  const rim=current?'#fff5ad':passed?'#d7fff0':'#7895a6';
  const colors=current?['#fff6ad','#ffc82b','#b96822']:passed?
    ['#9dfad6','#2aaf9c','#176384']:['#829ca8','#3b6174','#203d58'];
  return <>
    {current&&<Animated.View pointerEvents="none" style={[at(s,x-7,y-7,60,60),{
      borderRadius:21,borderWidth:2,borderColor:glow,
      shadowColor:glow,shadowOpacity:.9,shadowRadius:11,
      opacity:pulse.interpolate({inputRange:[0,1],outputRange:[.95,.45]}),
      transform:[{scale:pulse.interpolate({inputRange:[0,1],outputRange:[1,1.12]})}]}]}/>}
    <Pressable disabled={!available} onPress={onPress}
      accessibilityRole="button" accessibilityLabel={`Stage ${stage}${passed?' completed':current?' ready':' locked'}`}
      style={[at(s,x-2,y-2,50,50),{borderRadius:18,borderWidth:2,borderColor:rim,
        overflow:'hidden',shadowColor:current?glow:'#082839',shadowOpacity:current?.85:.55,
        shadowRadius:current?9:5,elevation:current?7:4}]}>
      <LinearGradient colors={colors as [string,string,string]} style={{flex:1,
        alignItems:'center',justifyContent:'center'}}>
        <View pointerEvents="none" style={{position:'absolute',left:5,right:5,top:3,height:2,
          backgroundColor:'#ffffffb0',borderRadius:3}}/>
        <View pointerEvents="none" style={{position:'absolute',left:5,right:5,bottom:3,
          height:2,backgroundColor:'#0a354f66',borderRadius:3}}/>
        <View pointerEvents="none" style={{width:35*s.sx,height:35*s.sy,borderRadius:12,
          borderWidth:1,borderColor:current?'#fff8ce':passed?'#b8fff1':'#91a9b1',
          backgroundColor:current?'#fff6d066':passed?'#e0fff033':'#0b2c4266',
          alignItems:'center',justifyContent:'center'}}>
          <Text style={{fontFamily:gameFonts.display,fontSize:18*s.sx,
            color:current?'#663914':passed?'#fff7d7':'#d1d9d8',
            textShadowColor:current?'#fff5c9':'#12344c',textShadowRadius:2}}>{stage}</Text>
        </View>
      </LinearGradient>
    </Pressable>
    <View pointerEvents="none" style={[at(s,x-1,y+47,48,17),{
      backgroundColor:passed?'#124b59e8':current?'#724223e8':'#19354bc9',
      borderRadius:9,borderWidth:1,borderColor:rim,
      alignItems:'center',justifyContent:'center',opacity:available?1:.72}]}>
      <Text style={{fontSize:11*s.sx,lineHeight:13*s.sy,
        color:passed?'#ffe477':current?'#fff4cc':'#9eafba',
        textShadowColor:'#4c2508',textShadowRadius:3}}>
        {'★'.repeat(stars)}{'☆'.repeat(3-stars)}
      </Text>
    </View>
  </>;
}

export default function Journey(){
  const {state}=useGame(), completed=state.profile.completedStages,progress=state.profile.islandProgress;
  const [island,setIsland]=useState(currentJourneyIsland(progress));
  const art=islandArt[island],done=progress[island]??0;
  const reward=islandCollectibleRewards[island];
  const wideIsland=Number(islands[island].art)>10;
  const [fade]=useState(()=>new Animated.Value(1));
  const [float]=useState(()=>new Animated.Value(0));
  const [pulse]=useState(()=>new Animated.Value(0));
  const switching=useRef(false);
  useEffect(()=>{
    const islandMotion=Animated.loop(Animated.sequence([
      Animated.timing(float,{toValue:1,duration:2800,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
      Animated.timing(float,{toValue:0,duration:2800,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
    ]));
    const currentMotion=Animated.loop(Animated.sequence([
      Animated.timing(pulse,{toValue:1,duration:1100,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
      Animated.timing(pulse,{toValue:0,duration:1100,easing:Easing.inOut(Easing.quad),useNativeDriver:true}),
    ]));
    islandMotion.start();currentMotion.start();
    return()=>{islandMotion.stop();currentMotion.stop()};
  },[float,pulse]);
  const switchIsland=(next:number)=>{
    if(switching.current||next<0||next>=islands.length)return;
    switching.current=true;
    Animated.timing(fade,{toValue:0,duration:125,easing:Easing.out(Easing.quad),useNativeDriver:true})
      .start(({finished})=>{
        if(!finished){switching.current=false;return;}
        setIsland(next);
        Animated.timing(fade,{toValue:1,duration:280,easing:Easing.out(Easing.cubic),useNativeDriver:true})
          .start(()=>{switching.current=false});
      });
  };
  return <Scene>{s=><>
    <Animated.Image source={art.bg} resizeMode="stretch"
      style={[at(s,0,0,435,975) as ImageStyle,{opacity:fade}]}/>
    <View style={[at(s,0,108,435,780),{backgroundColor:'#082a4a55'}]}/>
    <Animated.Image source={art.island} resizeMode="contain"
      style={[at(s,wideIsland?-77:8,240,wideIsland?589:419,543) as ImageStyle,{opacity:fade,
        transform:[{translateY:float.interpolate({inputRange:[0,1],outputRange:[0,5*s.sy]})}]}]}/>
    <Hud s={s}/>
    <Tap s={s} x={17} y={106} w={48} h={47} onPress={()=>router.back()}
      style={{backgroundColor:'#078ce9',borderWidth:2,borderColor:'#b9f5ff',borderRadius:14,alignItems:'center'}}>
      <Image source={images.ui_icon_back_v3} style={{width:34*s.sx,height:38*s.sy}} resizeMode="contain"/>
    </Tap>
    <Art s={s} source={images.gh_heading_ivory} x={70} y={106} w={350} h={54}/>
    <Label s={s} text="Island Journey" x={92} y={112} w={308} h={43} size={22} color="#49301e"/>
    <Animated.View pointerEvents="none" style={[at(s,65,164,305,37),{opacity:fade,
      transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[6*s.sy,0]})}]}]}>
      <Text style={{fontWeight:'900',fontSize:22*s.sx,color:'white',textAlign:'center',
        textShadowColor:'#15324c',textShadowRadius:4}}>{islands[island].name}</Text>
    </Animated.View>
    {island>0&&<Tap s={s} x={20} y={166} w={38} h={38} onPress={()=>switchIsland(island-1)}
      style={{borderRadius:12,backgroundColor:'#123a58dd',alignItems:'center'}}>
      <Text style={{fontSize:29,color:'white'}}>‹</Text></Tap>}
    {island<islands.length-1&&<Tap s={s} x={377} y={166} w={38} h={38}
      onPress={()=>switchIsland(island+1)} style={{borderRadius:12,backgroundColor:'#123a58dd',alignItems:'center'}}>
      <Text style={{fontSize:29,color:'white'}}>›</Text></Tap>}
    <Animated.View pointerEvents="none" style={[at(s,34,208,368,23),{opacity:fade}]}>
      <Text style={{color:'white',fontWeight:'800',fontSize:12*s.sx,textAlign:'center'}}>
        {done>=30?'Island complete · Rewards in Collection':
          `${done}/30 complete · Stage ${done+1} ready · ${reward?.bomb||reward?.flag?
            'Board + collectibles':'Board'} reward`}
      </Text>
    </Animated.View>
    <Animated.View pointerEvents="box-none" style={[at(s,0,0,435,975),{opacity:fade,
      transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[7*s.sy,0]})}]}]}>
    {Array.from({length:30},(_,i)=>{
      const stage=i+1,row=Math.floor(i/5),col=i%5,display=row%2?4-col:col;
      const x=62+display*66,y=wideIsland?335+row*62:285+row*78;
      const available=canEnterStage(completed,island,stage,progress),passed=stage<=done;
      const stars=state.profile.stageStars?.[island]?.[stage-1]??(passed?3:0);
      return <StageMarker key={stage} s={s} x={x} y={y} stage={stage}
        available={available} passed={passed} stars={stars} glow={islands[island].glow}
        pulse={pulse} onPress={()=>router.push(`/setup?mode=journey&island=${island}&stage=${stage}`)}/>;
    })}
    </Animated.View>
    <Label s={s} text="Completed        Current        Locked" x={82} y={767} w={272} h={25} size={12}/>
    <BottomNav s={s}/>
  </>}</Scene>;
}
