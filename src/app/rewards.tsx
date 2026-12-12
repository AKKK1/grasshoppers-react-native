import React from 'react';
import {Image, View} from 'react-native';
import {Text} from '../ui/language';
import {useLocalSearchParams} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {images} from '../game/assets';
import {useGame} from '../game/store';

const amounts=[100,125,150,175,200,250,350];
const today=()=>new Date().toLocaleDateString('en-CA');
export default function Rewards(){
  const {kind}=useLocalSearchParams<{kind?:string}>();
  const {state,dispatch}=useGame(),p=state.profile;
  const mystery=kind==='mystery',claimed=p.lastDaily===today();
  const current=claimed?p.dailyIndex:(p.dailyIndex+1)%7;
  return <Page title={mystery?'Mystery Box':'Daily Login Reward'} active="Play">
    {mystery?<Panel style={{alignItems:'center',padding:20}}>
      <Image source={images.gh_home_mystery_chest_v2} resizeMode="contain" style={{width:190,height:180}}/>
      <Text style={txt(23,'#fff0b5')}>One surprise each day</Text>
      <Text style={{color:'#cce8ff',marginVertical:12,textAlign:'center'}}>
        Your mystery reward may contain gold or diamonds.</Text>
      <Pill title={p.lastMystery===today()?'OPENED TODAY':'OPEN MYSTERY BOX'} kind="violet"
        onPress={()=>dispatch({type:'mystery'})} style={{width:'100%',height:50}}/>
    </Panel>:<>
      <Panel style={{alignItems:'center'}}>
        <Image source={images.ui_icon_daily_v3} resizeMode="contain" style={{width:95,height:87}}/>
        <Text style={txt(22,'#fff0b5')}>Day {current+1} · {amounts[current]} Gold</Text>
        <Text style={{color:'#cce8ff',marginVertical:9}}>
          {claimed?'Today’s reward is in your wallet':'Claim today’s login reward'}</Text>
        <Pill title={claimed?'CLAIMED TODAY':'CLAIM TODAY'}
          onPress={()=>dispatch({type:'daily'})} style={{width:'100%',height:48}}/>
      </Panel>
      <Panel>
        <Text style={txt(17,'#fff0b5')}>Your recent rewards</Text>
        <View style={{flexDirection:'row',gap:8,marginTop:10}}>
          <View style={{flex:1,backgroundColor:'#234c73',borderRadius:14,padding:10}}>
            <Text style={txt(12,'#bde5f4')}>YESTERDAY</Text>
            <Text style={txt(19,'#ffe29b')}>
              {p.dailyIndex>=0?`${amounts[claimed?(p.dailyIndex+6)%7:p.dailyIndex]} Gold`:'—'}</Text>
          </View>
          <View style={{flex:1,backgroundColor:'#5c3c74',borderRadius:14,padding:10}}>
            <Text style={txt(12,'#ebcbfa')}>TODAY</Text>
            <Text style={txt(19,'#ffe29b')}>{amounts[current]} Gold</Text>
          </View>
        </View>
      </Panel>
      <Text style={[txt(18,'#fff1be'),{marginBottom:9}]}>Seven day cycle</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
        {amounts.map((amount,i)=><View key={i} style={{width:'30%',borderWidth:2,
          borderColor:i===current?'#ffe17c':'#74d7e6',borderRadius:13,
          backgroundColor:i===current?'#694064':'#123d64',padding:9}}>
          <Text style={txt(12,'#caefff')}>DAY {i+1}</Text>
          <Text style={txt(17,'#ffe3a0')}>{amount} Gold</Text>
          {i===current&&<Text style={txt(10,'#fff')}>{claimed?'CLAIMED':'TODAY'}</Text>}
        </View>)}
      </View>
    </>}
    {state.message&&<Text style={[txt(14,'#fff2b1'),{textAlign:'center',marginTop:14}]}>{state.message}</Text>}
  </Page>;
}
