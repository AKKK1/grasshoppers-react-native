import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, View} from 'react-native';
import {Text} from '../ui/language';
import {Page, Panel, txt} from '../ui/Design';
import {CharacterAvatar} from '../ui/CharacterArt';
import {RankEntry, LeaderboardScope, fetchLeaderboard, rankApiConfigured} from '../game/rankApi';
import {useGame} from '../game/store';
import {CharacterId, characters} from '../game/catalog';

const scopes:LeaderboardScope[]=['global','local','friends'];
const knownSkins=new Set(characters.map(c=>c.id));
export default function Leaderboard(){
  const {state}=useGame(),p=state.profile;
  const [scope,setScope]=useState<LeaderboardScope>('global');
  const [entries,setEntries]=useState<RankEntry[]>([]);
  const [status,setStatus]=useState('Connecting…');
  const refresh=useCallback(async()=>{
    if(!rankApiConfigured){setStatus('Live leaderboard is unavailable in this build.');return}
    try{const rows=await fetchLeaderboard(scope,p.playerCode,p.region);
      setEntries(rows);setStatus(`Live · updated ${new Date().toLocaleTimeString()}`);
    }catch{setStatus('Server unavailable · retrying automatically')}
  },[scope,p.playerCode,p.region]);
  useEffect(()=>{const first=setTimeout(()=>void refresh(),0);
    const timer=setInterval(()=>void refresh(),15000);
    return()=>{clearTimeout(first);clearInterval(timer)}},[refresh]);
  return <Page title="Leaderboard" active="Social">
    <View style={{flexDirection:'row',gap:7,marginBottom:11}}>
      {scopes.map(item=><Pressable key={item} onPress={()=>setScope(item)}
        style={{flex:1,height:42,borderRadius:14,borderWidth:2,
          borderColor:scope===item?'#ffe494':'#85dde1',
          backgroundColor:scope===item?'#edbe44':'#e9f3dc',
          alignItems:'center',justifyContent:'center'}}>
        <Text style={txt(13,'#3d321d')}>{item.toUpperCase()}</Text>
      </Pressable>)}
    </View>
    <Panel><Text style={txt(14,'#fff1bf')}>{status}</Text>
      <Text style={{color:'#cdebf4',fontSize:11,marginTop:4}}>
        {scope==='local'?`Region: ${p.region}`:scope==='friends'?
          'You and your saved friends':'Top ranked players'} · refreshes every 15 seconds</Text>
    </Panel>
    {entries.map(entry=><Panel key={entry.playerId}
      style={{flexDirection:'row',alignItems:'center',minHeight:75,
        borderColor:entry.playerId===p.playerCode?'#ffe081':'#9bdee3'}}>
      <Text style={txt(18,'#ffdf83')}>#{entry.rank}</Text>
      <View style={{width:48,height:48,marginHorizontal:10}}>
        <CharacterAvatar id={knownSkins.has(entry.skin as CharacterId)?
          entry.skin as CharacterId:'firefighter'} size={48}/>
      </View>
      <View style={{flex:1}}><Text numberOfLines={1} style={txt(15,'#fff0b9')}>
        {entry.name}{entry.playerId===p.playerCode?' · YOU':''}</Text>
        <Text style={{color:'#c6e9f4',fontSize:11}}>
          {entry.wins}W · {entry.losses}L · {entry.region}</Text></View>
      <Text style={txt(17,'#ffe489')}>{entry.rating} RP</Text>
    </Panel>)}
    {!entries.length&&<Panel><Text style={txt(14,'#d5edf4')}>
      {scope==='friends'?'No ranked friends found yet.':'No live results yet.'}</Text></Panel>}
  </Page>;
}
