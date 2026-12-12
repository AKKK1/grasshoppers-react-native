import React,{useState} from 'react';
import {View} from 'react-native';
import {Text} from '../ui/language';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';

export default function History(){
  const {state}=useGame(),p=state.profile;
  const [tab,setTab]=useState<'ranked'|'classic'>('ranked');
  const format=(seconds:number|null)=>seconds==null?'NO RECORD':
    `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  return <Page title="Match History" active="More">
    <View style={{flexDirection:'row',gap:9,marginBottom:12}}>
      <Pill title="RANKED" kind={tab==='ranked'?'gold':'blue'}
        onPress={()=>setTab('ranked')} style={{flex:1,height:45}}/>
      <Pill title="CLASSIC RECORDS" kind={tab==='classic'?'gold':'blue'}
        onPress={()=>setTab('classic')} style={{flex:1,height:45}}/>
    </View>
    {tab==='classic'?<>
      <Panel><Text style={txt(21,'#fff0bc')}>Fastest Classic wins</Text>
        <Text style={{color:'#c7e8f0',marginTop:5}}>
          Your best winning time for each difficulty is saved on this device.</Text>
      </Panel>
      {(['easy','medium','hard'] as const).map((difficulty,index)=><Panel key={difficulty}
        style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',
          minHeight:88}}>
        <View>
          <Text style={txt(20,index===0?'#b4f5ce':index===1?'#ffe2a0':'#ffb4b2')}>
            {difficulty.toUpperCase()}</Text>
          <Text style={{color:'#b8d9e5',fontSize:12,marginTop:3}}>
            {index===0?'Small minefield':index===1?'Balanced challenge':'More bombs'}</Text>
        </View>
        <Text style={txt(23,'#fff0bc')}>{format(p.classicBestTimes[difficulty])}</Text>
      </Panel>)}
    </>:<>
    <Panel><Text style={txt(20,'#fff0bc')}>Ranked 1v1</Text>
      {p.rankedHistory.length===0&&<Text style={{color:'#c7e8f0',marginTop:8}}>
        No ranked matches yet.</Text>}
      {p.rankedHistory.map((result,index)=><View key={`${result.matchId}-${index}`}
        style={{borderTopWidth:1,borderColor:'#8dc9d350',paddingVertical:10,marginTop:7}}>
        <Text style={txt(16,result.won?'#b2f2bd':'#ffd1b1')}>
          {result.won?'WIN':'LOSS'} vs {result.opponent}</Text>
        <Text style={{color:'#d0ecf2',fontSize:12,marginTop:3}}>
          {result.delta>=0?'+':''}{result.delta} RP · {result.rating} RP</Text>
      </View>)}
    </Panel>
    <Panel><Text style={txt(20,'#fff0bc')}>2v2 rooms</Text>
      {p.duoHistory.length===0&&<Text style={{color:'#c7e8f0',marginTop:8}}>
        No team matches yet.</Text>}
      {p.duoHistory.map(result=><View key={result.roomId}
        style={{borderTopWidth:1,borderColor:'#8dc9d350',paddingVertical:10,marginTop:7}}>
        <Text style={txt(16,result.won===null?'#fff0bc':result.won?'#b2f2bd':'#ffd1b1')}>
          {result.won===null?'DRAW':result.won?'TEAM WIN':'TEAM LOSS'}</Text>
        <Text style={{color:'#d0ecf2',fontSize:12,marginTop:3}}>
          {result.ownScore} – {result.rivalScore} · {result.date}</Text>
      </View>)}
    </Panel>
    </>}
  </Page>;
}
