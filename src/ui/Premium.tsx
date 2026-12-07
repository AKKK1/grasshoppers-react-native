import React, {ReactNode} from 'react';
import {Image, Pressable, ScrollView, Text, View, ViewStyle} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {CharacterId} from '../game/catalog';
import {images} from '../game/assets';
import {characterJumpAtlases, characterPortraits} from './CharacterArt';
import {Pill} from './Design';
import {gameFonts} from './fonts';

export const luxury={navy:'#09254c',ink:'#241a32',gold:'#db9d2b',ivory:'#fff4dc',cyan:'#59e5f0'} as const;

export function PremiumPanel({children,style,tone='navy'}:{children:ReactNode;style?:ViewStyle;tone?:'navy'|'ivory'}){
  const colors=tone==='navy'?['#164477','#08264c','#071735'] as const:['#fffdf2','#faedcf','#eacb98'] as const;
  return <View style={[{borderWidth:2,borderColor:'#ffdb76',borderRadius:20,padding:2,
    shadowColor:'#071329',shadowOpacity:.3,shadowRadius:8,elevation:5,marginBottom:12},style]}>
    <LinearGradient colors={colors} style={{borderRadius:16,padding:12,borderWidth:1,
      borderColor:tone==='navy'?'#72dfe383':'#ffffffaa'}}>
      {children}
    </LinearGradient>
  </View>;
}

export function PremiumTitle({title,light=false}:{title:string;light?:boolean}){
  return <View style={{flexDirection:'row',alignItems:'center',gap:7,marginBottom:10}}>
    <Text style={{color:'#ffe287',fontSize:15}}>✦</Text>
    <Text style={{color:light?'#fff4d5':'#12345b',fontWeight:'900',fontFamily:gameFonts.display,fontSize:20,
      textShadowColor:light?'#0008':'#ffffffaa',textShadowRadius:2}}>{title}</Text>
    <View style={{height:1,flex:1,backgroundColor:light?'#ffe08199':'#c8a45099'}}/>
  </View>;
}

export function PremiumTabs<T extends string>({tabs,selected,onSelect}:{tabs:readonly T[];selected:T;onSelect:(tab:T)=>void}){
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:14}}>
    <View style={{flexDirection:'row',gap:6}}>{tabs.map(tab=><Pressable key={tab} onPress={()=>onSelect(tab)}
      style={{borderRadius:15,borderWidth:2,borderColor:tab===selected?'#ffe38a':'#d7b775',
        overflow:'hidden',shadowColor:'#08172d',shadowOpacity:.25,shadowRadius:4,elevation:3}}>
      <LinearGradient colors={tab===selected?['#43dce9','#0b77ba','#06336d']:['#fffdf1','#f4dfb8','#dfbf88']}
        style={{paddingHorizontal:12,paddingVertical:9,alignItems:'center'}}>
        <Text style={{color:tab===selected?'white':'#4b301c',fontWeight:'900',fontFamily:gameFonts.bold,fontSize:13}}>{tab}</Text>
      </LinearGradient>
    </Pressable>)}</View>
  </ScrollView>;
}

export function PremiumCharacterCard({id,name,role,action,onPress,locked=false,currency}:{
  id:CharacterId;name:string;role:string;action:string;onPress:()=>void;
  locked?:boolean;currency?:'coins'|'gems';
}){
  return <PremiumPanel tone="ivory" style={{width:'48%',marginBottom:12,opacity:locked?.82:1}}>
    <View style={{height:148,borderRadius:13,overflow:'hidden',borderWidth:2,borderColor:'#d6a64a',
      backgroundColor:luxury.navy,alignItems:'center',justifyContent:'center'}}>
      <LinearGradient colors={['#207298','#0d4679','#091e49']} style={{position:'absolute',width:'100%',height:'100%'}}/>
      <View style={{position:'absolute',top:5,right:7}}><Text style={{color:'#fff3a2',fontSize:14}}>✦</Text></View>
      <View style={{height:'96%',width:'96%',overflow:'hidden'}}>
        <Image source={characterPortraits[id]} resizeMode={characterJumpAtlases[id]?'stretch':'contain'}
          style={{height:characterJumpAtlases[id]?'210%':'100%',
            width:characterJumpAtlases[id]?'210%':'100%'}}/>
      </View>
    </View>
    <Text numberOfLines={1} style={{color:'#3c281c',fontWeight:'900',fontFamily:gameFonts.bold,fontSize:15,textAlign:'center',marginTop:7}}>{name}</Text>
    <Text numberOfLines={1} style={{color:'#785f43',fontFamily:gameFonts.body,fontSize:10,textAlign:'center',marginBottom:8}}>{role}</Text>
    {currency?<Pressable onPress={onPress} style={{borderRadius:15,borderWidth:2,
      borderColor:currency==='coins'?'#fff4a0':'#fbc8ff',overflow:'hidden',
      shadowColor:currency==='coins'?'#ffc534':'#fc60f5',shadowOpacity:.75,shadowRadius:7,elevation:5}}>
      <LinearGradient colors={currency==='coins'?
        ['#fff5a3','#ffcb25','#dc8204']:['#ffb4ff','#c037e4','#7014a9']}
        style={{height:32,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4}}>
        <Image source={currency==='coins'?images.gh_figma_coin:images.gh_figma_diamond_v2}
          resizeMode="contain" style={{width:24,height:24}}/>
        <Text style={{color:currency==='coins'?'#562a08':'#fff7fc',fontFamily:gameFonts.bold,
          fontWeight:'900',fontSize:13}}>{action.replace(/^[●◆]\s*/, '')}</Text>
      </LinearGradient>
    </Pressable>:<Pill title={action} onPress={onPress} kind={locked?'cream':'gold'} style={{height:34}}/>}
  </PremiumPanel>;
}
