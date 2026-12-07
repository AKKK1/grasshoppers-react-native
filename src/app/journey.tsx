import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Image, ImageStyle, Pressable, Text, View} from 'react-native';
import {router} from 'expo-router';
import {Art, BottomNav, Hud, Label, Scene, Tap, at} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {canEnterIsland, canEnterStage, islands, maxIslandUnlocked} from '../game/catalog';
import {useGame} from '../game/store';

export default function Journey(){
  const {state}=useGame(), completed=state.profile.completedStages,progress=state.profile.islandProgress;
  const [island,setIsland]=useState(maxIslandUnlocked(completed));
  const art=islandArt[island],done=progress[island]??0;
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
    if(switching.current||next<0||next>=islands.length||!canEnterIsland(completed,next))return;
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
    <Animated.Image source={island===1?art.island:images.gh_journey_terrain} resizeMode="stretch"
      style={[at(s,8,240,419,543) as ImageStyle,{opacity:fade,
        transform:[{translateY:float.interpolate({inputRange:[0,1],outputRange:[0,5*s.sy]})}]}]}/>
    <Hud s={s}/>
    <Tap s={s} x={17} y={106} w={48} h={47} onPress={()=>router.back()}
      style={{backgroundColor:'#078ce9',borderWidth:2,borderColor:'#b9f5ff',borderRadius:14,alignItems:'center'}}>
      <Image source={images.gh_icon_back_gloss} style={{width:34*s.sx,height:38*s.sy}} resizeMode="contain"/>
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
    {island<9&&canEnterIsland(completed,island+1)&&<Tap s={s} x={377} y={166} w={38} h={38}
      onPress={()=>switchIsland(island+1)} style={{borderRadius:12,backgroundColor:'#123a58dd',alignItems:'center'}}>
      <Text style={{fontSize:29,color:'white'}}>›</Text></Tap>}
    <Animated.View pointerEvents="none" style={[at(s,34,208,368,23),{opacity:fade}]}>
      <Text style={{color:'white',fontWeight:'800',fontSize:12*s.sx,textAlign:'center'}}>
        {done} completed · Stage {Math.min(30,done+1)} ready · 30 stages
      </Text>
    </Animated.View>
    <Animated.View pointerEvents="box-none" style={[at(s,0,0,435,975),{opacity:fade,
      transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[7*s.sy,0]})}]}]}>
    {Array.from({length:30},(_,i)=>{
      const stage=i+1,row=Math.floor(i/5),col=i%5,display=row%2?4-col:col;
      const x=62+display*66,y=285+row*78;
      const available=canEnterStage(completed,island,stage,progress),passed=stage<=done;
      return <React.Fragment key={stage}>
        {available&&!passed&&<Animated.View pointerEvents="none" style={[at(s,x-4,y-4,54,54),
          {borderRadius:20,borderWidth:2,borderColor:islands[island].glow,
            opacity:pulse.interpolate({inputRange:[0,1],outputRange:[.9,.3]}),
            transform:[{scale:pulse.interpolate({inputRange:[0,1],outputRange:[1,1.16]})}]}]}/>}
        <Pressable disabled={!available}
        onPress={()=>router.push(`/setup?mode=journey&island=${island}&stage=${stage}`)}
        style={[at(s,x,y,46,46),{borderRadius:17,backgroundColor:passed?'#87d943':available?'#ffd923':'#efe0ba',
          borderWidth:2,borderColor:passed?'#d9ff9c':'#fff8e0',alignItems:'center',justifyContent:'center',
          shadowColor:'#092a40',shadowOpacity:.35,shadowRadius:3,elevation:4}]}>
        <Text style={{fontWeight:'900',fontSize:19*s.sx,color:available?'#472b1c':'#978677'}}>{stage}</Text>
      </Pressable></React.Fragment>;
    })}
    </Animated.View>
    <Label s={s} text="Completed        Current        Locked" x={82} y={767} w={272} h={25} size={12}/>
    <BottomNav s={s}/>
  </>}</Scene>;
}
