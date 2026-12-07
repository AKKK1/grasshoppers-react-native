import React from 'react';
import {Text, View} from 'react-native';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';

export default function SeasonPass(){
  const {state,dispatch}=useGame(),p=state.profile;
  const tier=Math.min(20,Math.floor(p.xp/200));
  return <Page title="Season Pass">
    <Panel>
      <Text style={txt(22)}>Season rewards</Text>
      <Text style={[txt(14,'#dceeff'),{marginVertical:8}]}>Tier {tier} / 20 · Each tier requires 200 XP</Text>
      <View style={{height:16,backgroundColor:'#10243d',borderRadius:9,overflow:'hidden'}}>
        <View style={{width:`${p.xp%200/2}%`,height:'100%',backgroundColor:'#ffce29'}}/>
      </View>
      <Pill title={p.battlePass?'PREMIUM ACTIVE':'UNLOCK PREMIUM · ◆ 900'}
        onPress={()=>dispatch({type:'battlePass'})} style={{height:44,marginTop:13}}/>
    </Panel>
    <View style={{flexDirection:'row',gap:10,marginBottom:10}}>
      <Text style={[txt(17),{flex:1,textAlign:'center'}]}>FREE</Text>
      <Text style={[txt(17,'#ffe373'),{flex:1,textAlign:'center'}]}>PREMIUM</Text>
    </View>
    {Array.from({length:20},(_,i)=><View key={i} style={{flexDirection:'row',gap:10}}>
      <Panel style={{flex:1,opacity:i<tier?1:.65}}>
        <Text style={txt(13)}>Tier {i+1}</Text><Text style={txt(17,'#ffdf68')}>◎ {100+i*25}</Text>
        <Pill title={p.claimedFreeTiers.includes(i+1)?'CLAIMED':i<tier?'CLAIM':'Earn XP'}
          onPress={()=>dispatch({type:'claimPass',tier:i+1,lane:'free'})}
          style={{height:29,marginTop:6}}/>
      </Panel>
      <Panel style={{flex:1,opacity:p.battlePass?1:.5,borderColor:'#d89bff'}}>
        <Text style={txt(13)}>Tier {i+1}</Text><Text style={txt(17,'#e5b4ff')}>◆ {5+i*2}</Text>
        <Pill title={!p.battlePass?'LOCKED':p.claimedPremiumTiers.includes(i+1)?'CLAIMED':i<tier?'CLAIM':'Earn XP'}
          kind="violet" onPress={()=>dispatch({type:'claimPass',tier:i+1,lane:'premium'})}
          style={{height:29,marginTop:6}}/>
      </Panel>
    </View>)}
    <Text style={txt(13,'#ffeeb0')}>{state.message}</Text>
  </Page>;
}
