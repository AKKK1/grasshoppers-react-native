import React, {useState} from 'react';
import {Image, Pressable, View} from 'react-native';
import {Text} from '../ui/language';
import {LinearGradient} from 'expo-linear-gradient';
import {Page, Pill} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {bombProps, flagProps, characters, islands} from '../game/catalog';
import {useGame} from '../game/store';
import {selectedBombArt, selectedFlagArt} from '../game/equipment';
import {PremiumCharacterCard, PremiumPanel} from '../ui/Premium';
import {gameFonts} from '../ui/fonts';
import {useLocalSearchParams} from 'expo-router';
import {useStoreContent} from '../game/storefront';

type Tab='Characters'|'Boards'|'Bombs'|'Flags';
export default function Collection(){
  const {tab:requestedTab}=useLocalSearchParams<{tab?:string}>();
  const {state,dispatch}=useGame(),p=state.profile;
  const content=useStoreContent();
  const tabs:Tab[]=['Characters','Boards','Bombs','Flags'];
  const [tab,setTab]=useState<Tab>(tabs.includes(requestedTab as Tab)?requestedTab as Tab:'Characters');
  const [page,setPage]=useState(0),pageSize=6;
  const characterItems=[...characters].sort((a,b)=>Number(b.id===p.selectedSkin)-Number(a.id===p.selectedSkin));
  const boardItems=islands.map((item,index)=>({...item,index})).sort((a,b)=>
    Number(b.index===p.selectedBoard)-Number(a.index===p.selectedBoard));
  const bombItems=[...bombProps].sort((a,b)=>Number(b.id===p.selectedBomb)-Number(a.id===p.selectedBomb));
  const flagItems=[...flagProps].sort((a,b)=>Number(b.id===p.selectedFlag)-Number(a.id===p.selectedFlag));
  const count=tab==='Characters'?characters.length:tab==='Boards'?islands.length:
    tab==='Bombs'?bombProps.length:flagProps.length;
  const pages=Math.ceil(count/pageSize);
  const toolbar=<>
    <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:4}}>
      {([['Characters',images.ui_icon_collection_v3],['Boards',images.ui_icon_journey_v3],
        ['Bombs',images.ui_bomb_meadow_v4],['Flags',images.ui_flag_meadow_v4]] as const)
        .map(([name,icon])=><Pressable key={name} onPress={()=>{setTab(name);setPage(0)}}
          style={{width:'49%',height:41,borderRadius:13,borderWidth:2,
            borderColor:tab===name?'#ffeaa0':'#71d5e3',overflow:'hidden'}}>
          <LinearGradient colors={tab===name?['#23b8cf','#086c9e','#123c79']:
            ['#153f68','#0b3559','#092743']}
            style={{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6}}>
            <Image source={icon} resizeMode="contain" style={{width:30,height:30}}/>
            <Text style={{color:tab===name?'#fff0b6':'#d6f5f7',fontFamily:gameFonts.bold,
              fontSize:14}}>{name}</Text>
          </LinearGradient>
        </Pressable>)}
    </View>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',
      height:31,marginTop:3}}>
      <Pressable disabled={page===0} onPress={()=>setPage(page-1)}
        style={{width:43,height:29,borderRadius:10,backgroundColor:'#124675',alignItems:'center',opacity:page===0?.4:1}}>
        <Text style={{color:'#ffe497',fontSize:24,lineHeight:27}}>‹</Text>
      </Pressable>
      <Text style={{color:'#fff1c4',fontFamily:gameFonts.bold,fontSize:12}}>
        {tab.toUpperCase()}  ·  {page+1} / {pages}</Text>
      <Pressable disabled={page>=pages-1} onPress={()=>setPage(page+1)}
        style={{width:43,height:29,borderRadius:10,backgroundColor:'#124675',alignItems:'center',opacity:page>=pages-1?.4:1}}>
        <Text style={{color:'#ffe497',fontSize:24,lineHeight:27}}>›</Text>
      </Pressable>
    </View>
  </>;
  return <Page title="Collection" active="Collection" toolbar={toolbar} toolbarHeight={124}>
    {tab==='Characters'&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
      {characterItems.slice(page*pageSize,(page+1)*pageSize).map(c=>{
        const owned=p.ownedSkins.includes(c.id),equipped=p.selectedSkin===c.id;
        return <PremiumCharacterCard key={c.id} id={c.id} name={content.characterNames[c.id]??c.name} role={c.role}
          action={equipped?'EQUIPPED':owned?'EQUIP':'LOCKED'} locked={!owned}
          onPress={()=>owned&&dispatch({type:'equipSkin',id:c.id})}/>;
      })}
    </View>}
    {tab==='Boards'&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>{boardItems.slice(page*pageSize,(page+1)*pageSize).map(item=>{
      const i=item.index;
      return <PremiumPanel key={i} tone="ivory" style={{width:'48%'}}>
      <Image source={islandArt[i].island} style={{width:'100%',height:112}} resizeMode="contain"/>
      <Text numberOfLines={2} style={{color:'#432e25',fontFamily:gameFonts.bold,
        fontSize:14,height:38,textAlign:'center'}}>{item.name}</Text>
        <Text style={{color:'#785f43',fontSize:10,marginBottom:7,textAlign:'center'}}>Classic · Ranked · 2v2</Text>
        <Pill title={p.selectedBoard===i?'EQUIPPED':p.ownedBoards.includes(i)?'EQUIP':'LOCKED'}
          onPress={()=>dispatch({type:'equipBoard',island:i})} style={{height:32}}/>
      </PremiumPanel>})}</View>}
    {(tab==='Bombs'||tab==='Flags')&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>{(tab==='Bombs'?bombItems:flagItems)
      .slice(page*pageSize,(page+1)*pageSize).map(item=>{
      const kind=tab==='Bombs'?'bomb':'flag';
      const owned=p[kind==='bomb'?'ownedBombs':'ownedFlags'].includes(item.id);
      const selected=p[kind==='bomb'?'selectedBomb':'selectedFlag']===item.id;
      return <PremiumPanel key={item.id} tone="ivory" style={{width:'48%'}}>
        <Image source={kind==='bomb'?selectedBombArt(item.id):selectedFlagArt(item.id)} style={{width:'100%',height:112}} resizeMode="contain"/>
        <Text numberOfLines={2} style={{color:'#432e25',fontFamily:gameFonts.bold,
          fontSize:14,height:38,textAlign:'center'}}>{item.name}</Text>
          <Text style={{color:'#785f43',fontSize:10,marginBottom:7,textAlign:'center'}}>Classic · Ranked · 2v2</Text>
          <Pill title={selected?'EQUIPPED':owned?'EQUIP':'LOCKED'}
            onPress={()=>owned&&dispatch({type:'equipProp',kind,id:item.id})} style={{height:32}}/>
      </PremiumPanel>;
    })}</View>}
    {state.message&&<Text style={{color:'#fff3b5',fontWeight:'900',textAlign:'center'}}>{state.message}</Text>}
  </Page>;
}
