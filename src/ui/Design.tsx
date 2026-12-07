import React, {ReactNode, useEffect, useState} from 'react';
import {Animated, Easing, Image, ImageSourcePropType, ImageStyle, Pressable, ScrollView, Text, View, ViewStyle} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';
import {images} from '../game/assets';
import {useGame} from '../game/store';
import {CharacterAvatar} from './CharacterArt';
import {gameFonts} from './fonts';

export type SceneSize={width:number;height:number;sx:number;sy:number};
export function at(s:SceneSize,x:number,y:number,w:number,h:number):ViewStyle {
  return {position:'absolute',left:x*s.sx,top:y*s.sy,width:w*s.sx,height:h*s.sy};
}
export function Scene({children,background='#0a2545'}:{children:(s:SceneSize)=>ReactNode;background?:string}) {
  const [size,setSize]=useState({width:435,height:975});
  const s={...size,sx:size.width/435,sy:size.height/975};
  return <SafeAreaView style={{flex:1,backgroundColor:background}} edges={['top','bottom']}>
    <View style={{flex:1,overflow:'hidden'}} onLayout={e=>{
      const {width,height}=e.nativeEvent.layout;
      if(width!==size.width||height!==size.height)setSize({width,height});
    }}>{children(s)}</View>
  </SafeAreaView>;
}
export function Art({s,source,x,y,w,h,fit='stretch',style}:{s:SceneSize;source:ImageSourcePropType;x:number;y:number;w:number;h:number;fit?:'stretch'|'contain'|'cover';style?:ImageStyle}) {
  return <Image source={source} resizeMode={fit} style={[at(s,x,y,w,h) as ImageStyle,style]} />;
}
export function Label({s,text,x,y,w,h,size=16,color='white',weight='900',align='center'}:{s:SceneSize;text:string|number;x:number;y:number;w:number;h:number;size?:number;color?:string;weight?:'400'|'600'|'700'|'800'|'900';align?:'left'|'center'|'right'}) {
  return <View style={[at(s,x,y,w,h),{justifyContent:'center'}]} pointerEvents="none">
    <Text numberOfLines={2} style={{color,fontSize:size*s.sx,fontWeight:weight,fontFamily:gameFonts.bold,textAlign:align,
      textShadowColor:'#301e1ecc',textShadowOffset:{width:0,height:1},textShadowRadius:2}}>{text}</Text>
  </View>;
}
export function Tap({s,x,y,w,h,onPress,children,style}:{s:SceneSize;x:number;y:number;w:number;h:number;onPress:()=>void;children?:ReactNode;style?:ViewStyle}) {
  return <Pressable onPress={onPress} style={[at(s,x,y,w,h),style]}>{children}</Pressable>;
}
export function Pill({title,onPress,kind='gold',style}:{title:string;onPress:()=>void;kind?:'gold'|'blue'|'cream'|'violet';style?:ViewStyle}) {
  const [scale]=useState(()=>new Animated.Value(1));
  const press=(value:number,duration:number)=>Animated.timing(scale,{toValue:value,duration,
    easing:Easing.out(Easing.quad),useNativeDriver:true}).start();
  const palettes={gold:['#fff8c1','#ffdc26','#e99b09'],blue:['#80f4f6','#079de0','#0753a4'],cream:['#fffef5','#f7e9cf','#e3c492'],violet:['#efbbff','#a536df','#521073']} as const;
  return <Animated.View style={[{borderRadius:17,overflow:'hidden',borderWidth:2,
    borderColor:'#ffe49a',shadowColor:'#101b3b',shadowOpacity:.35,shadowRadius:6,elevation:5},style,
    {transform:[{scale}]}]}>
    <Pressable onPress={onPress} onPressIn={()=>press(.96,90)} onPressOut={()=>press(1,140)} style={{flex:1}}>
    <LinearGradient colors={palettes[kind]} style={{flex:1,alignItems:'center',justifyContent:'center'}}>
      <View pointerEvents="none" style={{position:'absolute',top:2,left:9,right:9,height:1,backgroundColor:'#ffffffaa'}}/>
      <Text style={{fontWeight:'900',fontFamily:gameFonts.bold,fontSize:16,color:kind==='gold'||kind==='cream'?'#4a2811':'white',
        textShadowColor:kind==='gold'?'#fff9c9':'#07172a77',textShadowRadius:1}}>{title}</Text>
    </LinearGradient>
    </Pressable>
  </Animated.View>;
}
function AmbientSparkles({s}:{s:SceneSize}){
  const [phase]=useState(()=>new Animated.Value(0));
  useEffect(()=>{const loop=Animated.loop(Animated.sequence([
    Animated.timing(phase,{toValue:1,duration:3400,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
    Animated.timing(phase,{toValue:0,duration:3400,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
  ]));loop.start();return()=>loop.stop()},[phase]);
  return <>{[[37,253],[380,312],[55,665],[364,730]].map(([x,y],i)=><Animated.Text key={i}
    pointerEvents="none" style={[at(s,x,y,20,20),{color:i%2?'#b5ffff':'#ffe4a1',fontSize:15*s.sx,
      textShadowColor:'#ffffff',textShadowRadius:5,
      opacity:phase.interpolate({inputRange:[0,1],outputRange:i%2?[.12,.72]:[.65,.12]})}]}>✦</Animated.Text>)}</>;
}
export function Hud({s}:{s:SceneSize}) {
  const {state}=useGame(),p=state.profile;
  return <>
    <Tap s={s} x={12} y={19} w={58} h={58} onPress={()=>router.push('/profile')}
      style={{borderWidth:3,borderColor:'#ffda44',borderRadius:17,backgroundColor:'#17437a',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
      <CharacterAvatar id={p.selectedSkin} size={Math.min(52*s.sx,52*s.sy)}/>
    </Tap>
    <View style={[at(s,77,26,126,46),{borderRadius:18,overflow:'hidden',borderWidth:2,borderColor:'#ffe18c',shadowColor:'#06132d',shadowOpacity:.4,elevation:5}]}>
      <LinearGradient colors={['#2277aa','#0b447c','#071e48']} style={{flex:1,flexDirection:'row',alignItems:'center'}}>
      <Image source={images.gh_figma_coin} style={{width:40*s.sx,height:40*s.sy}} resizeMode="contain" />
      <Text style={{color:'white',fontWeight:'900',fontFamily:gameFonts.bold,fontSize:16*s.sx}}>{p.coins>=1000?`${(p.coins/1000).toFixed(1)}K`:p.coins}</Text>
      </LinearGradient>
    </View>
    <View style={[at(s,211,26,134,46),{borderRadius:18,overflow:'hidden',borderWidth:2,borderColor:'#ffe18c',shadowColor:'#06132d',shadowOpacity:.4,elevation:5}]}>
      <LinearGradient colors={['#2277aa','#0b447c','#071e48']} style={{flex:1,flexDirection:'row',alignItems:'center'}}>
      <Image source={images.gh_figma_diamond_v2} style={{width:42*s.sx,height:39*s.sy}} resizeMode="contain" />
      <Text style={{color:'white',fontWeight:'900',fontFamily:gameFonts.bold,fontSize:16*s.sx}}>{p.gems.toLocaleString()}</Text>
      </LinearGradient>
    </View>
    <Tap s={s} x={353} y={20} w={62} h={60} onPress={()=>router.push('/settings')}>
      <Image source={images.gh_icon_settings_gloss} resizeMode="contain" style={{width:'100%',height:'100%'}} />
    </Tap>
  </>;
}
const nav=[['Play','/','gh_nav_play'],['Collection','/collection','gh_nav_collection'],
  ['Shop','/shop','gh_nav_shop'],['Friends','/friends','gh_nav_friends'],['More','/more','gh_nav_more']] as const;
export function BottomNav({s,active='Play'}:{s:SceneSize;active?:string}) {
  return <View style={[at(s,9,897,417,76),{backgroundColor:'#062344',borderColor:'#ffdc7b',borderWidth:3,
    borderRadius:25,padding:3,shadowColor:'#071b3c',shadowOpacity:.4,shadowRadius:10,elevation:10}]}>
    <LinearGradient colors={['#fffdf1','#f8e9ca','#e5ca99']} style={{flex:1,borderRadius:19,flexDirection:'row',overflow:'hidden'}}>
      {nav.map(([name,route,icon])=><Pressable key={name} onPress={()=>router.replace(route as any)}
        style={{flex:1,alignItems:'center',justifyContent:'center',overflow:'hidden',
          borderRadius:16,borderWidth:active===name?2:0,borderColor:'#fff0ac'}}>
        {active===name&&<LinearGradient colors={['#fff3a0','#ffd326','#eea512']}
          style={{position:'absolute',width:'100%',height:'100%'}}/>}
        <Image source={images[icon]} resizeMode="contain" style={{width:34*s.sx,height:33*s.sy}} />
        <Text style={{fontWeight:'900',fontFamily:gameFonts.bold,fontSize:11*s.sx,color:'#2d2343'}}>{name}</Text>
      </Pressable>)}
    </LinearGradient>
  </View>;
}
export function Page({title,children,active}:{title:string;children:ReactNode;active?:string}) {
  return <Scene>{s=><>
    <Image source={images.gh_theme_01_bg} resizeMode="stretch" style={{width:s.width,height:s.height,position:'absolute'}} />
    <LinearGradient colors={['#071737ee','#113964df','#06234dda']}
      style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/>
    <AmbientSparkles s={s}/>
    <Hud s={s}/>
    <View style={[at(s,20,104,395,63),{alignItems:'center',justifyContent:'center',borderRadius:22,
      borderWidth:2,borderColor:'#ffe59b',overflow:'hidden',shadowColor:'#04132e',shadowOpacity:.45,elevation:7}]}>
      <LinearGradient colors={['#225c91','#082b5a','#061b42']} style={{position:'absolute',width:'100%',height:'100%'}}/>
      <Text style={{position:'absolute',left:12,color:'#e5b556',fontSize:22}}>❧</Text>
      <Text style={{fontWeight:'900',fontFamily:gameFonts.display,fontSize:25*s.sx,color:'#fff1c9',textShadowColor:'#e6a735',
        textShadowRadius:4,textShadowOffset:{width:0,height:1}}}>{title}</Text>
      <Text style={{position:'absolute',right:12,color:'#e5b556',fontSize:22}}>❧</Text>
    </View>
    <View style={[at(s,18,179,399,705),{overflow:'hidden'}]}>
      <ScrollView contentContainerStyle={{paddingBottom:30}} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    </View>
    <BottomNav s={s} active={active}/>
  </>}</Scene>;
}
export function Panel({children,style}:{children:ReactNode;style?:ViewStyle}) {
  return <View style={[{borderWidth:2,borderColor:'#eec76d',borderRadius:20,backgroundColor:'#0c2e5bea',
    padding:13,marginBottom:12,shadowColor:'#06152d',shadowOpacity:.27,shadowRadius:6,elevation:4},style]}>{children}</View>;
}
export const txt=(size=15,color='white'):any=>({fontSize:size,color,fontWeight:'800',fontFamily:gameFonts.bold});
