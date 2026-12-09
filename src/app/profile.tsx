import React, {useState} from 'react';
import {Image, Share, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {characterById} from '../game/catalog';
import {useGame} from '../game/store';
import {CharacterAvatar} from '../ui/CharacterArt';
import {images} from '../game/assets';

export default function Profile(){
  const {state}=useGame(),p=state.profile;
  const rank=p.rankedRating<900?'Bronze':p.rankedRating<1100?'Silver':
    p.rankedRating<1300?'Gold':p.rankedRating<1500?'Diamond':'Champion';
  const [copied,setCopied]=useState(false);
  const copy=async()=>{await Clipboard.setStringAsync(p.playerCode);setCopied(true)};
  const achievement=(title:string,done:boolean,detail:string)=><View style={{width:'48%',borderWidth:2,
    borderColor:done?'#f7d273':'#7289a2',backgroundColor:'#0c2854',
    borderRadius:17,marginBottom:10,overflow:'hidden',opacity:done?1:.8}}>
    <LinearGradient colors={done?['#20578b','#0b3164','#071d45']:['#314760','#1a2c49','#101e35']}
      style={{padding:10,alignItems:'center',minHeight:127}}>
      <Image source={done?images.ui_trophy_achieved_v3:images.ui_trophy_locked_v3}
        style={{width:41,height:41}} resizeMode="contain"/>
      <Text style={[txt(13,'#fff0c7'),{textAlign:'center',marginTop:3}]}>{title}</Text>
      <Text style={{color:'#b5d9ec',fontSize:10,textAlign:'center',marginTop:2}}>{detail}</Text>
      <Text style={{color:done?'#8af4f5':'#b5becd',fontSize:10,fontWeight:'900',marginTop:5}}>
        {done?'✓ ACHIEVED':'◇ LOCKED'}</Text>
    </LinearGradient>
  </View>;
  return <Page title="Profile" active="More">
    <Panel style={{padding:15}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <View style={{width:116,height:116,borderRadius:25,borderWidth:4,borderColor:'#ffda70',backgroundColor:'#16497c',overflow:'hidden'}}>
        <CharacterAvatar id={p.selectedSkin} size={108}/>
      </View>
      <View style={{flex:1}}>
        <Text style={[txt(23,'#fff0c0'),{marginBottom:4}]}>{characterById(p.selectedSkin).name}</Text>
        <Text style={{color:'#a5f4f5',fontWeight:'900'}}>LEVEL {p.level}</Text>
        <View style={{height:12,borderRadius:8,backgroundColor:'#081b3e',borderWidth:1,borderColor:'#d9b669',marginTop:8,overflow:'hidden'}}>
          <LinearGradient colors={['#70f2f2','#168ed5']} style={{width:`${p.xp%200/2}%`,height:'100%'}}/>
        </View>
        <Text style={{color:'#d7eaf2',fontSize:10,marginTop:3}}>{p.xp%200}/200 XP</Text>
      </View>
      </View>
      <Pill title="Change avatar" onPress={()=>router.push('/collection')} kind="blue"
        style={{height:39,marginTop:12}}/>
    </Panel>
    <Panel>
      <Text style={txt(18,'#fff0c1')}>Ranked 1v1</Text>
      <Text style={{color:'#ffe38d',fontSize:24,fontWeight:'900',marginTop:7}}>
        {rank} · {p.rankedRating} RP</Text>
      <Text style={{color:'#c1eaf1',fontSize:12,marginTop:4}}>
        {p.rankedWins} wins · {p.rankedLosses} losses · Elo-style practice rating</Text>
      {p.rankedHistory.slice(0,3).map((result,i)=><View key={i}
        style={{flexDirection:'row',justifyContent:'space-between',marginTop:8,
          paddingTop:7,borderTopWidth:1,borderColor:'#ffffff30'}}>
        <Text style={{color:result.won?'#aef4c4':'#ffd0b4',fontWeight:'900'}}>
          {result.won?'WON':'LOST'} vs {result.opponent}</Text>
        <Text style={{color:result.delta>=0?'#aef4c4':'#ffd0b4',fontWeight:'900'}}>
          {result.delta>=0?'+':''}{result.delta} RP</Text>
      </View>)}
    </Panel>
    <Panel>
      <Text style={txt(17,'#fff0c1')}>Player code</Text>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:8}}>
        <Text style={txt(21,'#ffe79b')}>{p.playerCode}</Text>
        <Pill title={copied?'Copied':'Copy'} onPress={copy} kind="blue" style={{width:96,height:37}}/>
      </View>
      <Pill title="Share profile" onPress={()=>Share.share({message:`Grasshoppers player ${p.playerCode} · Level ${p.level}`})}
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
    <Text style={[txt(21,'#fff0c1'),{marginBottom:10}]}>✦ Achievements</Text>
    <View style={{flexDirection:'row',justifyContent:'space-between',flexWrap:'wrap'}}>
      {achievement('First Leap',p.wins>=1,'Win one match')}
      {achievement('Island Explorer',p.completedStages>=30,'Clear 30 stages')}
      {achievement('Treasure Keeper',p.ownedSkins.length>=3,'Own 3 heroes')}
      {achievement('Swift Hopper',p.fastestWin!=null&&p.fastestWin<120,'Win under 2 min')}
    </View>
  </Page>;
}
