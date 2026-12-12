import React from 'react';
import {Image, Pressable} from 'react-native';
import {Text} from '../ui/language';
import {router} from 'expo-router';
import {Page, Panel, txt} from '../ui/Design';
import {images} from '../game/assets';

const rows:[string,string,string,number][]=[
  ['Leaderboard','Global, local and friends rankings','/leaderboard',images.ui_icon_ranked_v3],
  ['Match History','Ranked 1v1 and 2v2 results','/history',images.ui_icon_classic_v3],
  ['Game Rules','Learn the tiles, flags and zones','/rules',images.ui_icon_journey_v3],
  ['Privacy','How game data is stored and used','/privacy',images.ui_icon_more_v3],
];
export default function More(){return <Page title="More" active="More">
  {rows.map(([title,detail,route,icon])=><Pressable key={title} onPress={()=>router.push(route as any)}>
    <Panel style={{flexDirection:'row',alignItems:'center',minHeight:83,
      borderColor:'#f6d78b',borderWidth:2}}>
      <Image source={icon} resizeMode="contain" style={{width:58,height:58,marginRight:10}}/>
      <Text style={{flex:1}}><Text style={txt(18)}>{title}</Text>{'\n'}
        <Text style={{color:'#c1e7f7',fontSize:12}}>{detail}</Text></Text>
      <Text style={txt(28,'#ffe471')}>›</Text>
    </Panel>
  </Pressable>)}
</Page>}
