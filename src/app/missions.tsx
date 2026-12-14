import React, {useEffect, useState} from 'react';
import {Image, View} from 'react-native';
import {Text} from '../ui/language';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {images} from '../game/assets';
import {dailyMissions, localDate, missionProgress} from '../game/missions';
import {useGame} from '../game/store';

export default function Missions(){
  const {state,dispatch}=useGame(),p=state.profile;
  const [date,setDate]=useState(localDate());
  useEffect(()=>{
    const timer=setInterval(()=>setDate(current=>{
      const next=localDate();return current===next?current:next;
    }),30_000);
    return()=>clearInterval(timer);
  },[]);
  return <Page title="Missions" active="Play">
    <Panel><Text style={txt(19,'#fff0b8')}>Your next adventure</Text>
      <Text style={{color:'#d3f2f7',marginTop:6}}>Seven missions today · one 10-diamond challenge.</Text>
    </Panel>
    {dailyMissions(date).map(m=>{
      const value=Math.min(m.target,missionProgress(p,m.id));
      const done=value>=m.target,claimed=p.claimedMissions.includes(`${date}:${m.id}`);
      return <Panel key={m.id} style={{borderColor:done?'#ffe387':'#91e7eb'}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
          <Image source={m.metric==='rankedWins'?
            images.ui_icon_ranked_v3:images.ui_icon_journey_v3}
            resizeMode="contain" style={{width:48,height:48}}/>
          <View style={{flex:1}}><Text style={txt(17,'#fff0b8')}>{m.title}</Text>
            <Text style={{color:'#d3edf5',fontSize:12,marginTop:3}}>{m.detail}</Text>
            <Text style={{color:'#ffe9a5',fontSize:13,marginTop:4}}>{value}/{m.target} completed</Text></View>
          <View style={{minWidth:80,alignItems:'center',paddingVertical:5,paddingHorizontal:7,
            borderRadius:13,borderWidth:1,borderColor:m.currency==='gems'?'#fba9ff':'#ffe397',
            backgroundColor:m.currency==='gems'?'#4d1767':'#624012'}}>
            <Text style={{color:'#fff7d9',fontSize:10,fontWeight:'800'}}>REWARD</Text>
            <View style={{flexDirection:'row',alignItems:'center',gap:2}}>
              <Image source={m.currency==='gems'?images.gh_figma_diamond_v2:images.gh_figma_coin}
                resizeMode="contain" style={{width:27,height:27}}/>
              <Text style={txt(17,'#fff9df')}>+{m.reward}</Text>
            </View>
            <Text style={{color:'#fff1ba',fontSize:10}}>{m.currency==='gems'?'DIAMONDS':'GOLD'}</Text>
          </View>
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
