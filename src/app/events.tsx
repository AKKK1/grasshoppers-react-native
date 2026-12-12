import React from 'react';
import {Image, View} from 'react-native';
import {Text} from '../ui/language';
import {router} from 'expo-router';
import {Page,Panel,Pill,txt} from '../ui/Design';
import {images,islandArt} from '../game/assets';
import {useGame} from '../game/store';
import {gameFonts} from '../ui/fonts';

export default function Events(){
  const {state,dispatch}=useGame(),p=state.profile;
  const next=()=>{
    if(!p.eventActive)dispatch({type:'eventEnter'});
    else if(state.match?.mode==='event'&&!state.match.ended){}
    else dispatch({type:'eventRound'});
    if(!p.eventActive&&p.coins<2000)return;
    router.replace('/match');
  };
  return <Page title="Events" active="Play">
    <Panel style={{alignItems:'center',overflow:'hidden'}}>
      <Image source={islandArt[1].bg} resizeMode="cover" style={{position:'absolute',
        width:'110%',height:'110%',opacity:.45}}/>
      <Image source={images.ui_icon_events_v3} resizeMode="contain" style={{width:72,height:72}}/>
      <Text style={[txt(25,'#fff2bb'),{fontFamily:gameFonts.display,
        textAlign:'center'}]}>EMBER CUP</Text>
      <Text style={{color:'#e1f6fa',textAlign:'center',marginTop:8,lineHeight:20}}>
        Beat 10 bot rivals. One entry costs 2,000 gold.</Text>
      <Image source={islandArt[1].island} resizeMode="contain"
        style={{width:'100%',height:205,marginTop:6}}/>
    </Panel>
    <Panel>
      <Text style={txt(19,'#fff0b8')}>Your tournament</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:12}}>
        {Array.from({length:10},(_,i)=><View key={i} style={{width:'18%',height:42,
          borderRadius:13,borderWidth:2,borderColor:i<p.eventWins?'#ffe499':'#70ceda',
          backgroundColor:i<p.eventWins?'#df9b20':'#123e65',
          alignItems:'center',justifyContent:'center'}}>
          <Text style={txt(16,i<p.eventWins?'#422309':'#d7f1f4')}>{i+1}</Text>
        </View>)}
      </View>
      <Text style={{color:'#c9ecf3',marginTop:12}}>
        {p.eventActive?`${p.eventWins}/10 rounds won · next round ${p.eventWins+1}`:
          p.eventWins===10?'Tournament complete':'No active entry'}</Text>
    </Panel>
    <Panel style={{flexDirection:'row',alignItems:'center',gap:10}}>
      <Image source={islandArt[1].island} resizeMode="contain" style={{width:93,height:88}}/>
      <View style={{flex:1}}>
        <Text style={txt(17,'#fff0b8')}>Grand prize · Ember board</Text>
        <Text style={{color:'#c9e9ef',fontSize:12,marginTop:4}}>
          Already owned? Claim 4,000 gold instead.</Text>
        <Text style={{color:'#ffe4a0',fontSize:12,marginTop:4}}>
          Plus a trophy on your profile.</Text>
      </View>
    </Panel>
    <Pill title={p.eventActive?'PLAY NEXT ROUND':p.eventWins===10?
      'ENTER AGAIN · 2,000 GOLD':'ENTER · 2,000 GOLD'}
      onPress={next} style={{height:51}}/>
    {!!state.message&&<Text style={{color:'#ffe4a0',textAlign:'center',marginTop:9}}>
      {state.message}</Text>}
  </Page>;
}
