import React, {useState} from 'react';
import {Image, Text, View} from 'react-native';
import {Page, Panel, Pill} from '../ui/Design';
import {islandArt} from '../game/assets';
import {bombProps, flagProps, characters, islands} from '../game/catalog';
import {useGame} from '../game/store';
import {selectedBombArt, selectedFlagArt} from '../game/equipment';
import {PremiumCharacterCard, PremiumTabs} from '../ui/Premium';

type Tab='Characters'|'Boards'|'Bombs'|'Flags';
export default function Collection(){
  const {state,dispatch}=useGame(),p=state.profile;
  const [tab,setTab]=useState<Tab>('Characters');
  return <Page title="Collection" active="Collection">
    <PremiumTabs tabs={['Characters','Boards','Bombs','Flags'] as Tab[]} selected={tab} onSelect={setTab}/>
    {tab==='Characters'&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
      {characters.map(c=>{
        const owned=p.ownedSkins.includes(c.id),equipped=p.selectedSkin===c.id;
        return <PremiumCharacterCard key={c.id} id={c.id} name={c.name} role={c.role}
          action={equipped?'EQUIPPED':owned?'EQUIP':'LOCKED'} locked={!owned}
          onPress={()=>owned&&dispatch({type:'equipSkin',id:c.id})}/>;
      })}
    </View>}
    {tab==='Boards'&&islands.map((item,i)=><Panel key={i} style={{flexDirection:'row',alignItems:'center'}}>
      <Image source={islandArt[i].island} style={{width:90,height:83}} resizeMode="contain"/>
      <View style={{flex:1}}><Text style={{color:'white',fontWeight:'900'}}>{item.name}</Text>
        <Text style={{color:'#bdeeff',fontSize:10,marginBottom:7}}>For Classic · Journey uses its island board</Text>
        <Pill title={p.selectedBoard===i?'EQUIPPED':p.ownedBoards.includes(i)?'EQUIP':'LOCKED'}
          onPress={()=>dispatch({type:'equipBoard',island:i})} style={{height:32}}/>
      </View>
    </Panel>)}
    {(tab==='Bombs'||tab==='Flags')&&(tab==='Bombs'?bombProps:flagProps).map(item=>{
      const kind=tab==='Bombs'?'bomb':'flag';
      const owned=p[kind==='bomb'?'ownedBombs':'ownedFlags'].includes(item.id);
      const selected=p[kind==='bomb'?'selectedBomb':'selectedFlag']===item.id;
      return <Panel key={item.id} style={{flexDirection:'row',alignItems:'center'}}>
        <Image source={kind==='bomb'?selectedBombArt(item.id):selectedFlagArt(item.id)} style={{width:86,height:79}} resizeMode="contain"/>
        <View style={{flex:1}}><Text style={{color:'white',fontWeight:'900'}}>{item.name}</Text>
          <Text style={{color:'#bdeeff',fontSize:10,marginBottom:7}}>Classic loadout</Text>
          <Pill title={selected?'EQUIPPED':owned?'EQUIP':'LOCKED'}
            onPress={()=>owned&&dispatch({type:'equipProp',kind,id:item.id})} style={{height:32}}/>
        </View>
      </Panel>;
    })}
    {state.message&&<Text style={{color:'#fff3b5',fontWeight:'900',textAlign:'center'}}>{state.message}</Text>}
  </Page>;
}
