import React, {useState} from 'react';
import {Image, Pressable, Text, View} from 'react-native';
import {Page, Pill} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {bombProps, flagProps, characters, islands} from '../game/catalog';
import {useGame} from '../game/store';
import {selectedBombArt, selectedFlagArt} from '../game/equipment';
import {PremiumCharacterCard, PremiumPanel, PremiumTabs, PremiumTitle} from '../ui/Premium';
import {gameFonts} from '../ui/fonts';

type Tab='Featured'|'Characters'|'Boards'|'Bombs'|'Flags';
const tabs:Tab[]=['Featured','Characters','Boards','Bombs','Flags'];
export default function Shop(){
  const {state,dispatch}=useGame(),p=state.profile;
  const [tab,setTab]=useState<Tab>('Featured');
  const characterCards=<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
    {characters.slice(2).map(c=><PremiumCharacterCard key={c.id} id={c.id} name={c.name} role={c.role}
      action={p.ownedSkins.includes(c.id)?'OWNED':c.price.toLocaleString()}
      currency={p.ownedSkins.includes(c.id)?undefined:c.currency}
      onPress={()=>dispatch({type:'buySkin',id:c.id})}/>)}
  </View>;
  return <Page title="Shop" active="Shop">
    <PremiumTabs tabs={tabs} selected={tab} onSelect={setTab}/>
    {tab==='Featured'&&<>
      <PremiumPanel tone="navy">
        <View style={{flexDirection:'row',alignItems:'center',marginBottom:8}}>
          <Image source={images.gh_home_season_icon} style={{width:82,height:78}} resizeMode="contain"/>
          <View style={{flex:1,marginLeft:5}}>
            <Text style={{fontWeight:'900',fontFamily:gameFonts.display,fontSize:24,color:'#fff0c1',textShadowColor:'#dca13e',textShadowRadius:3}}>Battle Pass</Text>
            <Text style={{color:'#c4f6ff',fontSize:12}}>Two reward tracks · one season</Text>
          </View>
        </View>
        <View style={{borderRadius:11,borderWidth:1,borderColor:'#ffe09b',backgroundColor:'#52367b',
          padding:8,marginBottom:6,flexDirection:'row',justifyContent:'space-between'}}>
          <Text style={{color:'#ffe59d',fontWeight:'900'}}>♛ Premium</Text>
          <Text style={{color:'white'}}>Heroes  ·  Gems  ·  Boards</Text>
        </View>
        <View style={{borderRadius:11,borderWidth:1,borderColor:'#86d9ee',backgroundColor:'#124a7a',
          padding:8,marginBottom:10,flexDirection:'row',justifyContent:'space-between'}}>
          <Text style={{color:'#d8f8ff',fontWeight:'900'}}>✧ Free</Text>
          <Text style={{color:'white'}}>Gold  ·  Gems  ·  Rewards</Text>
        </View>
        <Pill title={p.battlePass?'ACTIVATED':'BUY BATTLE PASS · ◆ 900'}
          onPress={()=>dispatch({type:'battlePass'})} style={{height:42}}/>
      </PremiumPanel>
      <PremiumTitle title="Island heroes" light/>
      {characterCards}
    </>}
    {tab==='Characters'&&characterCards}
    {tab==='Boards'&&islands.map((island,i)=><PremiumPanel key={island.name} tone="ivory">
      <View style={{flexDirection:'row',alignItems:'center'}}>
      <Image source={islandArt[i].island} style={{width:88,height:100}} resizeMode="contain"/>
      <View style={{flex:1,marginLeft:8}}>
        <Text style={{fontWeight:'900',fontSize:15,color:'#4c301d'}}>{island.name}</Text>
        <Text style={{fontSize:11,color:'#71573f',marginBottom:8}}>Buy for 1,000 gold or clear stage 30</Text>
        <Pill title={p.ownedBoards.includes(i)?'OWNED':'BUY · 1,000'}
          onPress={()=>dispatch({type:'buyBoard',island:i})} style={{height:33}}/>
      </View>
      </View>
    </PremiumPanel>)}
    {(tab==='Bombs'||tab==='Flags')&&(tab==='Bombs'?bombProps:flagProps).map(item=>{
      const kind=tab==='Bombs'?'bomb':'flag',owned=p[kind==='bomb'?'ownedBombs':'ownedFlags'].includes(item.id);
      return <PremiumPanel key={item.id} tone="ivory"><View style={{flexDirection:'row',alignItems:'center'}}>
        <Image source={kind==='bomb'?selectedBombArt(item.id):selectedFlagArt(item.id)}
          style={{width:70,height:75}} resizeMode="contain"/>
        <View style={{flex:1,marginLeft:8}}>
          <Text style={{fontWeight:'900',fontSize:16,color:'#4c301d'}}>{item.name}</Text>
          <Text style={{color:'#785e41',fontSize:11,marginBottom:5}}>Classic and ranked loadout</Text>
          <Pill title={owned?'OWNED':`BUY · ${item.price}`}
            onPress={()=>dispatch({type:'buyProp',kind,id:item.id})} style={{height:32}}/>
        </View>
      </View></PremiumPanel>;
    })}
    <PremiumPanel tone="ivory" style={{marginTop:6,marginBottom:20}}>
      <Pressable onPress={()=>dispatch({type:'daily'})}>
        <Text style={{fontWeight:'900',color:'#4c301d',fontSize:17}}>✦ Daily bonus</Text>
        <Text style={{color:'#6d5a45',marginTop:3}}>Claim your free reward</Text>
      </Pressable>
    </PremiumPanel>
    {state.message&&<Text style={{color:'#fff3b5',fontWeight:'900',textAlign:'center',marginBottom:20}}>{state.message}</Text>}
  </Page>;
}
