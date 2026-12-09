import React from 'react';
import {Image, Text, View} from 'react-native';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {images} from '../game/assets';
import {missions, missionProgress} from '../game/missions';
import {useGame} from '../game/store';

export default function Missions(){
  const {state,dispatch}=useGame(),p=state.profile;
  return <Page title="Missions" active="Play">
    <Panel><Text style={txt(19,'#fff0b8')}>Your next adventure</Text>
      <Text style={{color:'#d3f2f7',marginTop:6}}>Progress updates as you play. Claim completed missions for gold.</Text>
    </Panel>
    {missions.map(m=>{
      const value=Math.min(m.target,missionProgress(p,m.id));
      const done=value>=m.target,claimed=p.claimedMissions.includes(m.id);
      return <Panel key={m.id} style={{borderColor:done?'#ffe387':'#91e7eb'}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
          <Image source={m.id.includes('rival')||m.id.includes('ranked')?
            images.ui_icon_ranked_v3:images.ui_icon_journey_v3}
            resizeMode="contain" style={{width:58,height:58}}/>
          <View style={{flex:1}}><Text style={txt(17,'#fff0b8')}>{m.title}</Text>
            <Text style={{color:'#d3edf5',fontSize:12,marginTop:3}}>{m.detail}</Text>
            <Text style={{color:'#ffe9a5',fontSize:12,marginTop:4}}>
              {value}/{m.target} · +{m.reward} gold</Text></View>
        </View>
        <View style={{height:9,backgroundColor:'#19375a',borderRadius:6,overflow:'hidden',marginTop:9}}>
          <View style={{height:'100%',width:`${value/m.target*100}%`,backgroundColor:'#50dfe1'}}/>
        </View>
        <Pill title={claimed?'CLAIMED':done?'CLAIM REWARD':'GO TO MISSION'}
          onPress={()=>done?dispatch({type:'claimMission',id:m.id}):router.push(m.route as any)}
          kind={done?'gold':'cream'} style={{height:39,marginTop:9}}/>
      </Panel>;
    })}
    {state.message&&<Text style={txt(13,'#ffe8a1')}>{state.message}</Text>}
  </Page>;
}
