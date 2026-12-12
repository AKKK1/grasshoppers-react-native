import React from 'react';
import {Image, View} from 'react-native';
import {Text} from '../ui/language';
import {LinearGradient} from 'expo-linear-gradient';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';
import {images} from '../game/assets';
import {passRequiredLevel,passTierCount,unlockedPassTiers} from '../game/pass';
import {CharacterAvatar} from '../ui/CharacterArt';

export default function SeasonPass(){
  const {state,dispatch}=useGame(),p=state.profile;
  const tier=unlockedPassTiers(p.level);
  const previous=tier?passRequiredLevel(tier):0;
  const next=tier<passTierCount?passRequiredLevel(tier+1):previous;
  const progress=tier===passTierCount?100:Math.min(100,
    Math.max(0,(p.level-previous)/(next-previous)*100));
  return <Page title="Season Pass">
    <Panel style={{borderColor:'#ffe69a',backgroundColor:'#0b587bcf'}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
        <Image source={images.gh_home_season_icon} resizeMode="contain"
          style={{width:60,height:58}}/>
        <View style={{flex:1}}><Text style={txt(22,'#fff2c7')}>Season rewards</Text>
          <Text style={txt(12,'#d0f5f4')}>FREE & PREMIUM TRACKS</Text></View>
      </View>
      <Text style={[txt(14,'#dceeff'),{marginVertical:8}]}>
        Level {p.level} · {tier}/{passTierCount} rewards unlocked
        {tier<passTierCount?` · Next at Lv ${next}`:''}</Text>
      <View style={{height:16,backgroundColor:'#fff7d1',borderRadius:9,overflow:'hidden',
        borderWidth:1,borderColor:'#dbb36b'}}>
        <LinearGradient colors={['#b4fff1','#25d7db','#078eb4']}
          style={{width:`${progress}%`,height:'100%'}}/>
      </View>
      <Pill title={p.battlePass?'PREMIUM ACTIVE':'UNLOCK PREMIUM · $4.99'}
        onPress={()=>router.push('/offer')} style={{height:44,marginTop:13}}/>
    </Panel>
    <View style={{flexDirection:'row',gap:10,marginBottom:10}}>
      <Text style={[txt(17),{flex:1,textAlign:'center'}]}>FREE</Text>
      <Text style={[txt(17,'#ffe373'),{flex:1,textAlign:'center'}]}>PREMIUM</Text>
    </View>
    {Array.from({length:passTierCount},(_,i)=><View key={i} style={{flexDirection:'row',gap:8,marginBottom:9}}>
      <View style={{flex:1,opacity:i<tier?1:.65,borderWidth:2,borderColor:'#ffe49d',
        borderRadius:18,overflow:'hidden'}}>
        <LinearGradient colors={['#fffdf1','#f9eac9','#e6c996']}
          style={{padding:9,alignItems:'center'}}>
        <Text style={txt(13,'#744314')}>LEVEL {passRequiredLevel(i+1)}</Text>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4}}>
          <Image source={images.gh_figma_coin} resizeMode="contain" style={{width:32,height:32}}/>
          <Text style={txt(17,'#583717')}>{100+i*25}</Text>
        </View>
        <Pill title={p.claimedFreeTiers.includes(i+1)?'CLAIMED':i<tier?'CLAIM':`LV ${passRequiredLevel(i+1)}`}
          onPress={()=>dispatch({type:'claimPass',tier:i+1,lane:'free'})}
          style={{height:30,marginTop:6,width:'100%'}}/>
        </LinearGradient>
      </View>
      <View style={{flex:1,opacity:p.battlePass?1:.7,borderWidth:2,
        borderColor:'#9fe8e7',borderRadius:18,overflow:'hidden'}}>
        <LinearGradient colors={['#167b9d','#0b5279','#13365d']}
          style={{padding:9,alignItems:'center'}}>
        <Text style={txt(13,'#fff0b7')}>LEVEL {passRequiredLevel(i+1)} {p.battlePass?'':'· LOCKED'}</Text>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4}}>
          {i===0?<CharacterAvatar id="santa" size={32}/>:
            <Image source={images.gh_figma_diamond_v2} resizeMode="contain"
              style={{width:32,height:32}}/>}
          <Text style={txt(17,'#fff2c9')}>{i===0?`Santa + ${5+i*2}`:5+i*2}</Text>
        </View>
        <Pill title={!p.battlePass?'LOCKED':p.claimedPremiumTiers.includes(i+1)?'CLAIMED':i<tier?'CLAIM':`LV ${passRequiredLevel(i+1)}`}
          kind="violet" onPress={()=>dispatch({type:'claimPass',tier:i+1,lane:'premium'})}
          style={{height:30,marginTop:6,width:'100%'}}/>
        </LinearGradient>
      </View>
    </View>)}
    <Text style={txt(13,'#ffeeb0')}>{state.message}</Text>
  </Page>;
}
