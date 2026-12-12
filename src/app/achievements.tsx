import React, {useState} from 'react';
import {Image, Pressable, View} from 'react-native';
import {Text} from '../ui/language';
import {LinearGradient} from 'expo-linear-gradient';
import {Page} from '../ui/Design';
import {gameFonts} from '../ui/fonts';
import {useGame} from '../game/store';
import {TrophyCategory,trophiesFor} from '../game/achievements';

const categories=['All','Adventure','Monthly','Daily','Streak','Mastery'] as const;
export default function Achievements(){
  const {state}=useGame();
  const [category,setCategory]=useState<'All'|TrophyCategory>('All');
  const trophies=trophiesFor(state.profile);
  const earned=trophies.filter(t=>t.progress>=t.target).length;
  const visible=category==='All'?trophies:trophies.filter(t=>t.category===category);
  return <Page title="Trophy Museum" active="More">
    <View style={{borderRadius:18,borderWidth:2,borderColor:'#f9d876',padding:15,
      backgroundColor:'#102b53',marginBottom:12}}>
      <Text style={{fontFamily:gameFonts.display,color:'#fff0b6',fontSize:24}}>
        {earned} / {trophies.length} TROPHIES</Text>
      <Text style={{color:'#bcdfeb',fontSize:12,marginTop:4}}>
        Monthly victories, daily visits and your best adventures.</Text>
      <View style={{height:8,borderRadius:5,backgroundColor:'#274364',marginTop:10,overflow:'hidden'}}>
        <LinearGradient colors={['#47e1dc','#f4d66d']} style={{width:`${earned/trophies.length*100}%`,height:8}}/>
      </View>
    </View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:12}}>
      {categories.map(item=><Pressable key={item} onPress={()=>setCategory(item)}
        style={{paddingHorizontal:11,paddingVertical:8,borderRadius:12,borderWidth:1,
          borderColor:category===item?'#ffe493':'#6db3ca',
          backgroundColor:category===item?'#146fa0':'#102b52'}}>
        <Text style={{color:category===item?'#fff2bf':'#cceaf0',fontFamily:gameFonts.bold,
          fontSize:12}}>{item}</Text>
      </Pressable>)}
    </View>
    <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
      {visible.map(trophy=>{
        const achieved=trophy.progress>=trophy.target;
        return <View key={trophy.id} style={{width:'48.5%',marginBottom:9,borderRadius:17,
          borderWidth:2,borderColor:achieved?'#f6d476':'#57718f',overflow:'hidden'}}>
          <LinearGradient colors={achieved?['#1d6391','#103c71','#0c2448']:
            ['#263b59','#1a2e4d','#14253f']}
            style={{minHeight:188,padding:10,alignItems:'center'}}>
            <Image source={trophy.icon} resizeMode="contain" style={{width:78,height:78,
              opacity:achieved?1:.5}}/>
            <Text numberOfLines={1} style={{fontFamily:gameFonts.bold,fontSize:14,
              color:'#fff1c6',textAlign:'center'}}>{trophy.title}</Text>
            <Text numberOfLines={2} style={{fontSize:10,color:'#c6e6ed',textAlign:'center',
              minHeight:29,marginTop:3}}>{trophy.detail}</Text>
            <View style={{height:5,width:'100%',backgroundColor:'#142443',borderRadius:4,
              marginTop:6,overflow:'hidden'}}>
              <View style={{height:5,width:`${Math.min(100,trophy.progress/trophy.target*100)}%`,
                backgroundColor:achieved?'#ffe07d':'#5bcee1'}}/>
            </View>
            <Text style={{fontSize:10,fontFamily:gameFonts.bold,marginTop:5,
              color:achieved?'#ffe491':'#aad6e5'}}>
              {achieved?'ACHIEVED':`${Math.min(trophy.progress,trophy.target)} / ${trophy.target}`}
            </Text>
          </LinearGradient>
        </View>;
      })}
    </View>
  </Page>;
}
