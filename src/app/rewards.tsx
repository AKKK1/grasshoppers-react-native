import React from 'react';
import {Image, Text} from 'react-native';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {images} from '../game/assets';
import {useGame} from '../game/store';

const today=()=>new Date().toLocaleDateString('en-CA');
export default function Rewards(){
  const {state,dispatch}=useGame(),p=state.profile;
  return <Page title="Daily Rewards">
    <Panel style={{alignItems:'center'}}>
      <Image source={images.gh_icon_daily} resizeMode="contain" style={{width:110,height:105}}/>
      <Text style={txt(20)}>Daily Login Reward</Text>
      <Text style={{color:'#cce8ff',marginVertical:8}}>Day {(p.dailyIndex+2)%7+1} · Gold reward</Text>
      <Pill title={p.lastDaily===today()?'Claimed today':'CLAIM'}
        onPress={()=>dispatch({type:'daily'})} style={{width:'100%',height:48}}/>
    </Panel>
    <Panel style={{alignItems:'center'}}>
      <Image source={images.gh_home_mystery_chest_v2} resizeMode="contain" style={{width:144,height:135}}/>
      <Text style={txt(20)}>Mystery Box</Text>
      <Text style={{color:'#cce8ff',marginVertical:8}}>Open once per day for gold or diamonds</Text>
      <Pill title={p.lastMystery===today()?'Opened today':'OPEN BOX'} kind="violet"
        onPress={()=>dispatch({type:'mystery'})} style={{width:'100%',height:48}}/>
    </Panel>
    <Text style={[txt(15,'#fff2b1'),{textAlign:'center'}]}>{state.message??'New rewards arrive tomorrow.'}</Text>
  </Page>;
}
