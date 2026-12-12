import React, {useState} from 'react';
import {Image, Pressable, ScrollView, View} from 'react-native';
import {Text} from '../ui/language';
import {LinearGradient} from 'expo-linear-gradient';
import {router} from 'expo-router';
import {at, Scene, SceneSize} from '../ui/Design';
import {images} from '../game/assets';
import {gameFonts} from '../ui/fonts';

const GOLD='#ffdf7a';
function Reward({source,title,detail}:{source:any;title:string;detail:string}){
  return <View style={{flex:1,alignItems:'center',minWidth:90}}>
    <View style={{width:79,height:75,alignItems:'center',justifyContent:'center',
      borderRadius:18,backgroundColor:'#072b56',borderWidth:2,borderColor:'#80e9f1'}}>
      <Image source={source} resizeMode="contain" style={{width:67,height:65}}/>
    </View>
    <Text style={{fontFamily:gameFonts.bold,color:'#fff4c9',fontSize:13,marginTop:5,textAlign:'center'}}>{title}</Text>
    <Text style={{color:'#bfe8ef',fontSize:11,textAlign:'center'}}>{detail}</Text>
  </View>;
}
function OfferCard({s,onClose}:{s:SceneSize;onClose:()=>void}){
  const [message,setMessage]=useState('');
  return <View style={[at(s,25,108,385,674),{borderRadius:29,borderWidth:3,borderColor:'#ffeaa0',
    overflow:'hidden',shadowColor:'#ffca5e',shadowOpacity:.8,shadowRadius:20,elevation:18}]}>
    <LinearGradient colors={['#253c76','#0e2452','#0a1538']} style={{flex:1}}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{alignItems:'center',paddingBottom:15}}>
        <View style={{height:132,width:'100%',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
          <LinearGradient colors={['#fff4a6','#ffc942','#dd7c12']} style={{position:'absolute',width:'100%',height:'100%'}}/>
          <View style={{position:'absolute',top:8,left:11,right:11,height:1,backgroundColor:'#fff9dd'}}/>
          <Image source={images.gh_home_season_icon} resizeMode="contain" style={{width:86,height:74,position:'absolute',left:5,top:29}}/>
          <Text style={{fontFamily:gameFonts.display,fontSize:47,color:'#fffbd5',
            textShadowColor:'#8e3c10',textShadowOffset:{width:2,height:4},textShadowRadius:3,
            marginLeft:37}}>VIP</Text>
          <Text style={{fontFamily:gameFonts.bold,fontSize:22,color:'#63300f',marginLeft:35,marginTop:-10}}>
            ISLAND BUNDLE</Text>
          <Text style={{fontFamily:gameFonts.bold,fontSize:11,color:'#734212',marginLeft:35}}>
            A special start for your journey</Text>
        </View>
        <View style={{height:3,width:'100%',backgroundColor:'#fff6c1'}}/>
        <View style={{marginTop:9,backgroundColor:'#51247b',borderColor:'#e8b5ff',borderWidth:2,
          borderRadius:15,paddingHorizontal:16,paddingVertical:5}}>
          <Text style={{fontFamily:gameFonts.display,fontSize:19,color:'#fff4c5'}}>THREE PREMIUM REWARDS</Text>
        </View>
        <View style={{width:'100%',height:195,alignItems:'center',justifyContent:'center'}}>
          <LinearGradient colors={['#6637ab66','#683fe511','#0d285900']}
            style={{position:'absolute',width:265,height:160,borderRadius:100}}/>
          <Image source={images.gh_home_mystery_chest_v2} resizeMode="contain"
            style={{width:220,height:175}}/>
          <Image source={images.gh_figma_diamond_v2} resizeMode="contain"
            style={{width:66,height:60,position:'absolute',left:24,top:71,
              transform:[{rotate:'-14deg'}]}}/>
          <Image source={images.gh_figma_coin} resizeMode="contain"
            style={{width:62,height:62,position:'absolute',right:21,top:73,
              transform:[{rotate:'15deg'}]}}/>
        </View>
        <View style={{width:'91%',height:2,backgroundColor:'#d6ae60',marginBottom:14}}/>
        <View style={{width:'100%',flexDirection:'row',justifyContent:'space-evenly',paddingHorizontal:9}}>
          <Reward source={images.gh_figma_diamond_v2} title="500 Diamonds" detail="Store currency"/>
          <Reward source={images.gh_home_season_icon} title="Battle Pass" detail="Premium track"/>
          <Reward source={images.gh_figma_coin} title="2,500 Gold" detail="Bonus coins"/>
        </View>
        <Text style={{color:GOLD,fontFamily:gameFonts.bold,fontSize:12,marginTop:20}}>
          ONE-TIME BUNDLE</Text>
        <Pressable onPress={()=>setMessage('Store checkout needs product IDs before purchases can be enabled.')}
          accessibilityRole="button" accessibilityLabel="Buy VIP Island Bundle for 7 dollars and 99 cents"
          style={{width:'86%',height:68,marginTop:7,borderRadius:20,borderWidth:3,borderColor:'#fff7ae',
            overflow:'hidden',shadowColor:'#ffd21d',shadowOpacity:.75,shadowRadius:12,elevation:8}}>
          <LinearGradient colors={['#fff888','#ffcf20','#ee8a0e']}
            style={{flex:1,alignItems:'center',justifyContent:'center'}}>
            <Text style={{fontFamily:gameFonts.bold,fontSize:32,color:'#542600',
              textShadowColor:'#fff5b4',textShadowRadius:2}}>$7.99</Text>
          </LinearGradient>
        </Pressable>
        <Text style={{color:'#cbe7ed',fontSize:11,marginTop:7}}>One-time purchase · No timer</Text>
        {!!message&&<Text style={{color:'#ffefad',fontFamily:gameFonts.bold,fontSize:11,
          textAlign:'center',marginHorizontal:18,marginTop:9}}>{message}</Text>}
      </ScrollView>
    </LinearGradient>
    <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close offer"
      style={{position:'absolute',right:8,top:8,width:43,height:43,borderRadius:13,
        backgroundColor:'#124e8b',borderWidth:2,borderColor:'#fff2b2',
        alignItems:'center',justifyContent:'center'}}>
      <Text style={{fontFamily:gameFonts.bold,color:'white',fontSize:26,lineHeight:30}}>×</Text>
    </Pressable>
  </View>;
}
export default function Offer(){
  return <Scene>{s=><>
    <Image source={images.gh_theme_01_bg} resizeMode="stretch"
      style={{position:'absolute',width:s.width,height:s.height}}/>
    <View style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#061127dc'}}/>
    <Text style={[at(s,85,31,265,59),{fontFamily:gameFonts.display,color:'#fff2bd',
      fontSize:34*s.sx,textAlign:'center'}]}>SHOP</Text>
    <OfferCard s={s} onClose={()=>router.replace('/shop')}/>
  </>}</Scene>;
}
