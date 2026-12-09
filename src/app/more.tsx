import React from 'react';
import {Pressable, Text} from 'react-native';
import {router} from 'expo-router';
import {Page, Panel, txt} from '../ui/Design';

const rows:[string,string,string][]=[
  ['Profile','Avatar, records and achievements','/profile'],
  ['Match history','Ranked 1v1 and 2v2 results','/history'],
  ['Leaderboard','Global, local and friends rankings','/leaderboard'],
  ['Settings','Account and privacy','/settings'],
  ['Season Pass','Free and premium reward track','/season-pass'],
];
export default function More(){return <Page title="More" active="More">
  {rows.map(([title,detail,route])=><Pressable key={title} onPress={()=>router.push(route as any)}>
    <Panel style={{flexDirection:'row',alignItems:'center',minHeight:67}}>
      <Text style={{flex:1}}><Text style={txt(18)}>{title}</Text>{'\n'}
        <Text style={{color:'#c1e7f7',fontSize:12}}>{detail}</Text></Text>
      <Text style={txt(28,'#ffe471')}>›</Text>
    </Panel>
  </Pressable>)}
</Page>}
