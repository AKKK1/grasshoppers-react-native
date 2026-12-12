import React, {useState} from 'react';
import {Image, View} from 'react-native';
import {Text} from '../ui/language';
import {router,useLocalSearchParams} from 'expo-router';
import {Art, Hud, Label, Pill, Scene, Tap, at} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {Bonus, ClassicDifficulty, canEnterStage, islands, rewardMultiplier} from '../game/catalog';
import {useGame} from '../game/store';

const bonuses:[Bonus,string,string][]=[
  ['life','+1 Life','Start with an extra life'],
  ['reveal','Reveal 4','Open four safe tiles'],
  ['mark','Mark bomb','Flag one mine safely'],
];
export default function Setup(){
  const params=useLocalSearchParams<{mode?:string;island?:string;stage?:string}>();
  const {state,dispatch}=useGame();
  const journey=params.mode==='journey',ranked=params.mode==='ranked';
  const island=Math.min(islands.length-1,Math.max(0,Number(params.island)||0));
  const stage=Math.min(30,Math.max(1,Number(params.stage)||1));
  const [difficulty,setDifficulty]=useState<ClassicDifficulty>('medium');
  const [selected,setSelected]=useState<Bonus[]>([]);
  const art=islandArt[journey?island:state.profile.selectedBoard];
  const start=()=>{
    if(journey&&!canEnterStage(state.profile.completedStages,island,stage,state.profile.islandProgress)) return;
    if(ranked){router.replace(`/online?mode=ranked&bonuses=${selected.join(',')}` as any);return;}
    dispatch({type:'start',mode:journey?'journey':'classic',island,stage,difficulty,bonuses:selected});
    router.replace('/match');
  };
  return <Scene>{s=><>
    <Art s={s} source={art.bg} x={0} y={0} w={435} h={975}/>
    <View style={[at(s,0,90,435,885),{backgroundColor:'#082342b5'}]}/>
    <Hud s={s}/>
    <Tap s={s} x={18} y={105} w={45} h={43} onPress={()=>router.back()}>
      <Image source={images.ui_icon_back_v3} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
    </Tap>
    <Label s={s} text={journey?`${islands[island].name} · Stage ${stage}`:ranked?'Ranked · choose bonuses':'Classic Minesweeper'}
      x={64} y={103} w={350} h={49} size={22}/>
    <Art s={s} source={art.island} x={102} y={158} w={231} h={265} fit="contain"/>
    <Label s={s} text={journey?'Clear the island to unlock the next stage':ranked?'12×22 board · opponent search starts next':'Choose a difficulty and play immediately'}
      x={30} y={422} w={375} h={40} size={14}/>
    {!journey&&!ranked&&<>
      <Label s={s} text="DIFFICULTY" x={31} y={471} w={374} h={30} size={18}/>
      {(['easy','medium','hard'] as const).map((d,i)=><Tap key={d} s={s} x={29+i*128} y={508} w={121} h={55}
        onPress={()=>setDifficulty(d)} style={{borderRadius:16,borderWidth:2,borderColor:'white',
          backgroundColor:difficulty===d?'#ffd82e':'#f7ead4',alignItems:'center',justifyContent:'center'}}>
        <Text style={{fontWeight:'900',color:'#4c301e'}}>{d.toUpperCase()}</Text>
      </Tap>)}
    </>}
    <Label s={s} text="CHOOSE YOUR MATCH BONUSES" x={27} y={journey||ranked?473:585} w={380} h={32} size={18}/>
    {bonuses.map(([id,title,description],i)=>{
      const y=(journey||ranked?518:629)+i*62,active=selected.includes(id);
      return <Tap key={id} s={s} x={32} y={y} w={371} h={55} onPress={()=>setSelected(active?selected.filter(b=>b!==id):[...selected,id])}
        style={{borderRadius:15,borderWidth:2,borderColor:active?'#ffde53':'#8fe8ff',
          backgroundColor:active?'#5e3d18ee':'#0c3f72ee',paddingLeft:15,justifyContent:'center'}}>
        <Text style={{fontWeight:'900',color:'white',fontSize:16}}>{active?'✓  ':'○  '}{title}</Text>
        <Text style={{color:'#d4efff',fontSize:11}}>{description}</Text>
      </Tap>;
    })}
    <Label s={s} text={`Gold & XP reward ×${rewardMultiplier(selected.length).toFixed(1)}`}
      x={35} y={journey||ranked?722:826} w={365} h={32} size={15}/>
    <Pill title={ranked?'FIND OPPONENT':'▶  START MATCH'} onPress={start}
      style={at(s,33,journey||ranked?775:871,369,63)}/>
  </>}</Scene>;
}
