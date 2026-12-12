import React, {useState} from 'react';
import {Image, Share, Text, TextInput, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {characterById} from '../game/catalog';
import {useStoreContent} from '../game/storefront';
import {useGame} from '../game/store';
import {CharacterPortrait} from '../ui/CharacterArt';
import {images} from '../game/assets';
import {trophiesFor} from '../game/achievements';

export default function Profile(){
  const {state,dispatch}=useGame(),p=state.profile;
  const content=useStoreContent();
  const rank=p.rankedRating<900?'Bronze':p.rankedRating<1100?'Silver':
    p.rankedRating<1300?'Gold':p.rankedRating<1500?'Diamond':'Champion';
  const [copied,setCopied]=useState(false);
  const [name,setName]=useState(p.displayName);
  const copy=async()=>{await Clipboard.setStringAsync(p.playerCode);setCopied(true)};
  const trophies=trophiesFor(p),earned=trophies.filter(t=>t.progress>=t.target).length;
  return <Page title="Profile" active="More">
    <Panel style={{padding:15}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <View style={{width:150,height:184,borderRadius:25,borderWidth:4,
        borderColor:'#ffda70',backgroundColor:'#113961',overflow:'hidden'}}>
        <LinearGradient colors={['#1a6090','#0a2854','#091932']}
          style={{position:'absolute',width:'100%',height:'100%'}}/>
        <CharacterPortrait id={p.selectedSkin} width={142} height={176}/>
      </View>
      <View style={{flex:1}}>
        <Text style={[txt(23,'#fff0c0'),{marginBottom:4}]}>{content.characterNames[p.selectedSkin]??characterById(p.selectedSkin).name}</Text>
        <Text style={{color:'#a5f4f5',fontWeight:'900'}}>LEVEL {p.level}</Text>
        <View style={{height:12,borderRadius:8,backgroundColor:'#081b3e',borderWidth:1,borderColor:'#d9b669',marginTop:8,overflow:'hidden'}}>
          <LinearGradient colors={['#70f2f2','#168ed5']} style={{width:`${p.xp%200/2}%`,height:'100%'}}/>
        </View>
        <Text style={{color:'#d7eaf2',fontSize:10,marginTop:3}}>{p.xp%200}/200 XP</Text>
      </View>
      </View>
      <Pill title="Change avatar" onPress={()=>router.push('/collection?tab=Characters')} kind="blue"
        style={{height:39,marginTop:12}}/>
    </Panel>
    <Panel>
      <Text style={txt(18,'#fff0c1')}>Player name</Text>
      <View style={{flexDirection:'row',alignItems:'center',gap:8,marginTop:9}}>
        <TextInput value={name} onChangeText={setName} maxLength={20}
          accessibilityLabel="Player name" placeholder="Choose a name"
          placeholderTextColor="#89aabc" style={{flex:1,color:'white',fontSize:17,
            backgroundColor:'#0a3157',borderWidth:2,borderColor:'#7dcdda',
            borderRadius:12,paddingHorizontal:12,height:43}}/>
        <Pill title="SAVE" kind="blue" onPress={()=>dispatch({type:'setDisplayName',name})}
          style={{width:76,height:42}}/>
      </View>
      <Text style={{color:'#bddae4',fontSize:11,marginTop:6}}>3–20 characters</Text>
    </Panel>
    <Panel style={{alignItems:'center'}}>
      <Text style={txt(17,'#fff0c1')}>CURRENT RANK</Text>
      <Text style={{color:'#ffe38d',fontSize:29,fontWeight:'900',marginTop:7}}>
        {rank} · {p.rankedRating} RP</Text>
    </Panel>
    <Panel>
      <Text style={txt(17,'#fff0c1')}>Player code</Text>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:8}}>
        <Text style={txt(21,'#ffe79b')}>{p.playerCode}</Text>
        <Pill title={copied?'Copied':'Copy'} onPress={copy} kind="blue" style={{width:96,height:37}}/>
      </View>
      <Pill title="Share profile" onPress={()=>Share.share({message:`Grasshoppers player ${p.displayName} (${p.playerCode}) · Level ${p.level}`})}
        kind="cream" style={{height:39,marginTop:13}}/>
    </Panel>
    <Panel>
      <Text style={txt(18,'#fff0c1')}>✦ Game records</Text>
      <View style={{flexDirection:'row',marginTop:12}}>
        {[[String(p.wins),'Wins'],[String(p.losses),'Losses'],[p.fastestWin==null?'—':`${Math.floor(p.fastestWin/60)}:${String(p.fastestWin%60).padStart(2,'0')}`,'Fastest win']].map(([value,label])=><View key={label}
          style={{flex:1,alignItems:'center',borderRightWidth:label==='Fastest win'?0:1,borderColor:'#d5b67588'}}>
          <Text style={txt(21,'#ffe18b')}>{value}</Text><Text style={{color:'#c7e6ef',fontSize:11}}>{label}</Text>
        </View>)}
      </View>
      <Text style={{color:'#b7e5ee',fontSize:11,textAlign:'center',marginTop:10}}>Journey stages {p.completedStages}/300</Text>
    </Panel>
    <Panel>
      <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
        <Image source={images.trophy_15_v1} resizeMode="contain" style={{width:70,height:70}}/>
        <View style={{flex:1}}>
          <Text style={txt(20,'#fff0c1')}>Trophy Museum</Text>
          <Text style={{color:'#bce6ee',marginTop:3}}>{earned} / {trophies.length} achievements</Text>
        </View>
      </View>
      <Pill title="VIEW ALL TROPHIES" onPress={()=>router.push('/achievements')}
        kind="blue" style={{height:42,marginTop:11}}/>
    </Panel>
  </Page>;
}
