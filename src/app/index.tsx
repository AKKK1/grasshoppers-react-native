import React, {useEffect, useState} from 'react';
import {Animated, Image, ImageStyle, View} from 'react-native';
import {Text} from '../ui/language';
import {LinearGradient} from 'expo-linear-gradient';
import {router} from 'expo-router';
import {Art, BottomNav, Scene, SceneSize, Tap, at} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {islands,currentJourneyIsland} from '../game/catalog';
import {useGame} from '../game/store';
import {CharacterAvatar} from '../ui/CharacterArt';
import {gameFonts} from '../ui/fonts';
import {claimableMissions} from '../game/missions';

const modes=[['Journey',images.ui_icon_journey_v3],['Ranked',images.ui_icon_ranked_v3],
  ['Classic',images.ui_icon_classic_v3],['2v2',images.ui_icon_2v2_v3]] as const;
const today=()=>new Date().toLocaleDateString('en-CA');
function Sparkles({s,intensity}:{s:SceneSize;intensity:number}){
  const [drift]=useState(()=>new Animated.Value(0));
  useEffect(()=>{const loop=Animated.loop(Animated.timing(drift,{toValue:1,duration:3900,useNativeDriver:true}));
    loop.start();return()=>loop.stop()},[drift]);
  if(intensity<=0)return null;
  return <>{[[39,314],[79,537],[134,439],[195,521],[258,332],[342,547],[382,436],
    [93,678],[350,652]].map(([x,y],i)=><Animated.View key={i} pointerEvents="none"
    style={[at(s,x,y,3+i%3,3+i%3),{borderRadius:10,
      backgroundColor:i%3?'#ffe4a3':'#a7faff',shadowColor:i%3?'#ffb841':'#36e9ff',
      shadowRadius:8,shadowOpacity:1,
      opacity:drift.interpolate({inputRange:[0,.22,.78,1],
        outputRange:[0,.9*intensity,.7*intensity,0]}),
      transform:[{translateY:drift.interpolate({inputRange:[0,1],outputRange:[0,-(26+i%4*10)*s.sy]})},
        {translateX:drift.interpolate({inputRange:[0,1],outputRange:[0,(i%2?8:-8)*s.sx]})}]}
    ]}/> )}</>;
}
function GlossCard({s,x,y,w,h,colors,children,border='#ffe9a5',radius=19}:{s:SceneSize;
  x:number;y:number;w:number;h:number;colors:readonly [string,string,...string[]];
  children?:React.ReactNode;border?:string;radius?:number}){
  return <View style={[at(s,x,y,w,h),{borderRadius:radius,overflow:'hidden',borderWidth:2,
    borderColor:border,shadowColor:'#7c461c',shadowOpacity:.38,shadowRadius:8,elevation:6}]}>
    <LinearGradient colors={colors} style={{flex:1}}/>
    <View pointerEvents="none" style={{position:'absolute',left:10,right:10,top:3,height:2,
      backgroundColor:'#ffffffbb',borderRadius:4}}/>
    {children}
  </View>;
}
function HomeHud({s,skin,coins,gems,onCurrency}:{s:SceneSize;skin:string;coins:number;
  gems:number;onCurrency:(kind:'gold'|'gems')=>void}){
  return <>
    <GlossCard s={s} x={15} y={18} w={61} h={62} colors={['#fff6c7','#ffd352','#c7831a']}
      radius={20}/>
    <Tap s={s} x={19} y={22} w={53} h={54} onPress={()=>router.push('/profile')}
      style={{borderRadius:16,overflow:'hidden',backgroundColor:'#1d6091',
        alignItems:'center',justifyContent:'center'}}>
      <CharacterAvatar id={skin as any} size={49*s.sx}/>
    </Tap>
    <GlossCard s={s} x={84} y={24} w={124} h={47} colors={['#fffef3','#f9e5bd','#e9c88c']}/>
    <Art s={s} source={images.gh_figma_coin} x={86} y={26} w={43} h={43} fit="contain"/>
    <Text style={[at(s,128,34,57,28),{fontFamily:gameFonts.bold,color:'#253847',
      fontSize:17*s.sx,textAlign:'center'}]}>{coins>=1000?`${(coins/1000).toFixed(1)}K`:coins}</Text>
    <Tap s={s} x={180} y={33} w={25} h={29} onPress={()=>onCurrency('gold')}>
      <Image source={images.ui_icon_plus_v3} resizeMode="contain" style={{width:'100%',height:'100%'}}/>
    </Tap>
    <GlossCard s={s} x={215} y={24} w={125} h={47} colors={['#fffef3','#f9e5bd','#e9c88c']}/>
    <Art s={s} source={images.gh_figma_diamond_v2} x={219} y={28} w={43} h={39} fit="contain"/>
    <Text style={[at(s,260,34,58,28),{fontFamily:gameFonts.bold,color:'#253847',
      fontSize:17*s.sx,textAlign:'center'}]}>{gems.toLocaleString()}</Text>
    <Tap s={s} x={313} y={33} w={25} h={29} onPress={()=>onCurrency('gems')}>
      <Image source={images.ui_icon_plus_v3} resizeMode="contain" style={{width:'100%',height:'100%'}}/>
    </Tap>
    <Tap s={s} x={355} y={17} w={63} h={62} onPress={()=>router.push('/settings')}>
      <Image source={images.ui_icon_settings_v3} resizeMode="contain" style={{width:'100%',height:'100%'}}/>
    </Tap>
  </>;
}
function Reward({s,x,y,source,title,route,active}:{s:SceneSize;x:number;y:number;source:number;
  title:string;route:string;active:boolean}){
  const [pulse]=useState(()=>new Animated.Value(0));
  useEffect(()=>{if(!active){pulse.setValue(0);return;}
    const loop=Animated.loop(Animated.sequence([
      Animated.timing(pulse,{toValue:1,duration:950,useNativeDriver:true}),
      Animated.timing(pulse,{toValue:0,duration:1150,useNativeDriver:true}),
    ]));loop.start();return()=>loop.stop()},[active,pulse]);
  return <>
    <GlossCard s={s} x={x} y={y} w={78} h={77}
      colors={['#fffefa','#fff2d5','#f2d39a']} border="#e9ab55" radius={17}/>
    <Tap s={s} x={x} y={y} w={78} h={77} onPress={()=>router.push(route as any)}
      style={{alignItems:'center',justifyContent:'center'}}>
      <Animated.Image source={source} resizeMode="contain" style={{width:73*s.sx,height:61*s.sy,
        transform:[{translateY:pulse.interpolate({inputRange:[0,1],outputRange:[0,-3*s.sy]})},
          {rotate:pulse.interpolate({inputRange:[0,1],outputRange:['-2deg','2deg']})}]}}/>
      <Text style={{fontFamily:gameFonts.bold,color:'#173b50',fontSize:12*s.sx,
        marginTop:-11*s.sy}}>{title}</Text>
      {active&&<Animated.View pointerEvents="none" style={{position:'absolute',right:4,top:3,
        width:13,height:13,borderRadius:7,backgroundColor:'#e82841',borderWidth:2,
        borderColor:'#fff5c4',transform:[{scale:pulse.interpolate({inputRange:[0,1],
          outputRange:[.95,1.17]})}]}}/>}
    </Tap>
  </>;
}
export default function Home(){
  const {state}=useGame(),p=state.profile;
  const [currency,setCurrency]=useState<'gold'|'gems'|null>(null);
  useEffect(()=>{if(state.ready&&!p.tutorialSeen)router.replace('/rules?intro=1')},
    [state.ready,p.tutorialSeen]);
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
  const island=currentJourneyIsland(p.islandProgress),art=islandArt[island];
  const go=()=>mode===0?router.push('/journey'):mode===1?router.push('/online?mode=ranked'):
    mode===2?router.push('/setup?mode=classic'):router.push('/online?mode=2v2');
  const xp=Math.max(0,Math.min(100,(p.xp%200)/2));
  return <Scene background="#3dbbdf">{s=><>
    <Art s={s} source={art.bg} x={0} y={0} w={435} h={975}/>
    
    <Animated.Image source={images.gh_home_balloon} resizeMode="contain"
      style={[at(s,-18,190,151,170) as ImageStyle,{transform:[
        {translateY:sway.interpolate({inputRange:[0,1],outputRange:[0,9*s.sy]})},
        {rotate:sway.interpolate({inputRange:[0,1],outputRange:['-2deg','2deg']})}]}]}/>
    <Art s={s} source={images.gh_home_logo_v4} x={280} y={178} w={198} h={62} fit="contain"/>
    <Animated.Image source={art.island} resizeMode="contain"
      style={[at(s,-18,235,471,402) as ImageStyle,{transform:[
        {translateY:float.interpolate({inputRange:[0,1],outputRange:[0,11*s.sy]})}]}]}/>
    <Sparkles s={s} intensity={p.vfxLevel}/>
    <Tap s={s} x={105} y={290} w={210} h={315} onPress={()=>router.push('/journey')}
      style={{backgroundColor:'transparent'}}/>
    <HomeHud s={s} skin={p.selectedSkin} coins={p.coins} gems={p.gems}
      onCurrency={setCurrency}/>
    <Tap s={s} x={28} y={93} w={379} h={73} onPress={()=>router.push('/season-pass')}
      style={{borderRadius:20,borderWidth:3,borderColor:'#fff0ad',overflow:'hidden',
        shadowColor:'#2f376f',shadowOpacity:.5,shadowRadius:8,elevation:7}}>
      <LinearGradient colors={['#56eced','#0c979d','#0d537a']} style={{flex:1}}/>
      <View pointerEvents="none" style={{position:'absolute',top:4,left:12,right:12,
        height:2,backgroundColor:'#ffffffcc'}}/>
      <Image source={images.gh_home_season_icon} resizeMode="contain"
        style={{position:'absolute',left:6,top:2,width:75*s.sx,height:67*s.sy}}/>
      <Text style={{position:'absolute',left:89*s.sx,top:12*s.sy,
        fontFamily:gameFonts.display,fontSize:25*s.sx,color:'#fff1b3',
        textShadowColor:'#603214',textShadowRadius:3}}>SEASON PASS</Text>
      <View style={{position:'absolute',left:90*s.sx,top:49*s.sy,width:241*s.sx,
        height:13*s.sy,borderRadius:8,backgroundColor:'#072f51',borderWidth:1,
        borderColor:'#fff1b5',overflow:'hidden'}}>
        <LinearGradient colors={['#92fff3','#0ccde1','#0a8fc3']}
          style={{width:`${Math.min(100,p.level*5)}%`,height:'100%'}}/>
      </View>
      <Text style={{position:'absolute',right:13,top:18*s.sy,color:'#fff3c2',
        fontFamily:gameFonts.bold,fontSize:24*s.sx}}>›</Text>
    </Tap>
    <Reward s={s} x={347} y={259} source={images.ui_icon_daily_v3} title="Daily"
      route="/rewards?kind=daily" active={p.lastDaily!==today()}/>
    <Reward s={s} x={347} y={349} source={images.ui_icon_missions_v4} title="Missions"
      route="/missions" active={claimableMissions(p).length>0}/>
    <Reward s={s} x={347} y={439} source={images.ui_icon_events_v3} title="Events"
      route="/events" active={p.eventActive}/>
    <GlossCard s={s} x={82} y={622} w={271} h={57}
      colors={['#fffef4ef','#fff0d9ef','#b6e9e8ef']} border="#ffe5a2" radius={23}/>
    <Tap s={s} x={83} y={622} w={269} h={57} onPress={()=>router.push('/journey')}>
      <Image source={images.ui_icon_journey_v3} resizeMode="contain"
        style={{position:'absolute',left:6*s.sx,top:5*s.sy,width:47*s.sx,height:46*s.sy}}/>
      <Text style={{position:'absolute',left:53*s.sx,top:4*s.sy,width:208*s.sx,
        textAlign:'center',fontFamily:gameFonts.display,fontSize:16*s.sx,color:'#af1882',
        textShadowColor:'#fffdf6',textShadowRadius:2}}>PLAY THIS ISLAND ›</Text>
      <Text numberOfLines={1} style={{position:'absolute',left:57*s.sx,top:25*s.sy,
        width:202*s.sx,textAlign:'center',fontFamily:gameFonts.bold,
        fontSize:10*s.sx,color:'#23465a'}}>LV {p.level} · {islands[island].name.toUpperCase()} · {p.islandProgress[island]??0}/30</Text>
      <View style={{position:'absolute',left:60*s.sx,top:41*s.sy,width:194*s.sx,
        height:10*s.sy,borderWidth:1,borderColor:'#cc9e55',borderRadius:10,
        backgroundColor:'#fff9df',overflow:'hidden'}}>
        <LinearGradient colors={['#9dfff4','#18d4e9','#058ab6']}
          style={{width:`${xp}%`,height:'100%'}}/>
      </View>
    </Tap>
    {modes.map(([title,icon],i)=><Tap key={title} s={s} x={18+i*100} y={692} w={97} h={69}
      onPress={()=>setMode(i)} style={{borderRadius:17,overflow:'hidden',
        borderWidth:2,borderColor:mode===i?'#fff5a5':'#d5a35a',
        alignItems:'center',justifyContent:'center',elevation:5,
        shadowColor:mode===i?'#ffc430':'#4b5c79',shadowOpacity:.5,shadowRadius:7}}>
      <LinearGradient colors={mode===i?['#fff6b2','#ffdb53','#eea91c']:
        ['#fffefa','#f9ebce','#e2ceaa']}
        style={{position:'absolute',width:'100%',height:'100%'}}/>
      <Image source={icon} style={{width:60*s.sx,height:54*s.sy,marginTop:-8*s.sy}}
        resizeMode="contain"/>
      <Text style={{fontSize:12*s.sx,fontFamily:gameFonts.bold,color:'#243b4c',
        marginTop:-10*s.sy}}>{title}</Text>
    </Tap>)}
    <Tap s={s} x={48} y={779} w={339} h={90} onPress={go}
      style={{borderRadius:31,overflow:'hidden',borderWidth:3,borderColor:'#fff8bf',
        shadowColor:'#ffc32a',shadowOpacity:.75,shadowRadius:15,elevation:10}}>
      <LinearGradient colors={['#fffbbd','#ffe436','#ffc008','#e99205']}
        style={{flex:1,alignItems:'center',justifyContent:'center'}}>
        <View style={{position:'absolute',left:16,right:16,top:4,height:2,
          backgroundColor:'#fffef5'}}/>
        <Text style={{fontFamily:gameFonts.display,fontSize:43*s.sx,color:'#5a2f11',
          textShadowColor:'#fff8d1',textShadowRadius:3}}>PLAY</Text>
      </LinearGradient>
    </Tap>
    <BottomNav s={s}/>
    {currency&&<>
      <Tap s={s} x={0} y={0} w={435} h={975} onPress={()=>setCurrency(null)}
        style={{backgroundColor:'#06152cc9'}}/>
      <View style={[at(s,32,317,371,303),{borderRadius:27,borderWidth:3,
        borderColor:'#ffe4a0',backgroundColor:'#103d67',alignItems:'center',
        padding:18,shadowColor:'#56d9e4',shadowOpacity:.8,shadowRadius:20}]}>
        <Image source={currency==='gold'?images.gh_figma_coin:images.gh_figma_diamond_v2}
          style={{width:91*s.sx,height:89*s.sy}} resizeMode="contain"/>
        <Text style={{fontFamily:gameFonts.display,fontSize:28*s.sx,color:'#fff0ae',
          textAlign:'center'}}>{currency==='gold'?'GOLD PACKS':'DIAMOND PACKS'}</Text>
        <Text style={{fontFamily:gameFonts.body,fontSize:14*s.sx,color:'#d5f2fa',
          textAlign:'center',marginTop:6}}>
          {currency==='gold'?'Power up your collection and unlock island boards.':
            'Rare heroes and premium rewards await.'}</Text>
        <Text style={{fontFamily:gameFonts.bold,color:'#ffe49e',marginTop:10}}>
          {currency==='gold'?'Current balance · '+p.coins.toLocaleString():
            'Current balance · '+p.gems.toLocaleString()}</Text>
      </View>
      <Tap s={s} x={78} y={548} w={279} h={48} onPress={()=>{
        const tab=currency==='gold'?'Gold':'Featured';setCurrency(null);
        router.push(`/shop?tab=${tab}` as any);
      }} style={{borderRadius:16,borderWidth:2,borderColor:'#fff3b6',
        backgroundColor:'#ffc831',alignItems:'center',justifyContent:'center'}}>
        <Text style={{fontFamily:gameFonts.bold,fontSize:17*s.sx,color:'#533013'}}>
          VIEW OFFERS</Text>
      </Tap>
    </>}
  </>}</Scene>;
}
