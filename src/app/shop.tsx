import React, {useEffect,useState} from 'react';
import {Image, Linking, Pressable, TextInput, View} from 'react-native';
import {Text} from '../ui/language';
import {router,useLocalSearchParams} from 'expo-router';
import {Page, Pill} from '../ui/Design';
import {images, islandArt} from '../game/assets';
import {bombProps, flagProps, characters, islands} from '../game/catalog';
import {useGame} from '../game/store';
import {selectedBombArt, selectedFlagArt} from '../game/equipment';
import {PremiumCharacterCard, PremiumPanel, PremiumTabs, PremiumTitle} from '../ui/Premium';
import {gameFonts} from '../ui/fonts';
import {StoreOffer,useStoreContent} from '../game/storefront';
import {CharacterAvatar} from '../ui/CharacterArt';
import {testPromosEnabled} from '../game/promos';
import {getRewardedAdError,showRewardedDailyGemsAd} from '../game/rewardedAd';

type Tab='Featured'|'Characters'|'Boards'|'Bombs'|'Flags'|'Gold'|'Passes';
const tabs:Tab[]=['Featured','Characters','Boards','Bombs','Flags','Gold','Passes'];
function OfferTile({offer,onPress}:{offer:StoreOffer;onPress:()=>void}){
  const art=offer.asset==='coin'?images.gh_figma_coin:offer.asset==='diamond'?
    images.gh_figma_diamond_v2:offer.asset==='pass'?images.gh_home_season_icon:
      images.gh_home_mystery_chest_v2;
  return <PremiumPanel tone="ivory" style={{width:'48%'}}>
    <Image source={offer.imageUrl?{uri:offer.imageUrl}:art} resizeMode="contain"
      style={{width:'100%',height:105}}/>
    <Text numberOfLines={2} style={{color:'#402c22',fontFamily:gameFonts.bold,
      fontSize:14,height:36,textAlign:'center'}}>{offer.title}</Text>
    <Text numberOfLines={2} style={{color:'#765d46',fontSize:11,height:32,
      textAlign:'center'}}>{offer.description}</Text>
    <Pill title={offer.priceLabel} onPress={onPress} style={{height:35}}/>
  </PremiumPanel>;
}
export default function Shop(){
  const {tab:requestedTab}=useLocalSearchParams<{tab?:string}>();
  const {state,dispatch}=useGame(),p=state.profile;
  const [tab,setTab]=useState<Tab>(tabs.includes(requestedTab as Tab)?requestedTab as Tab:'Featured');
  const [page,setPage]=useState(0),[shopMessage,setShopMessage]=useState('');
  const [now,setNow]=useState(0),[adLoading,setAdLoading]=useState(false);
  useEffect(()=>{
    const initial=setTimeout(()=>setNow(Date.now()),0);
    const timer=setInterval(()=>setNow(Date.now()),30000);
    return ()=>{clearTimeout(initial);clearInterval(timer);};
  },[]);
  const gemCooldown=now===0?(p.lastDailyGemsAt?6*60*60*1000:0):
    Math.max(0,(p.lastDailyGemsAt??0)+6*60*60*1000-now);
  const gemMinutes=Math.ceil(gemCooldown/60000);
  const gemTime=`${Math.floor(gemMinutes/60)}:${String(gemMinutes%60).padStart(2,'0')}`;
  const [promoCode,setPromoCode]=useState('');
  const content=useStoreContent();
  const offer=(id:string)=>content.offers.find(item=>item.id===id);
  const allCharacters=characters;
  const featuredCharacters=[
    ...characters.filter(c=>!p.ownedSkins.includes(c.id)&&c.currency==='coins'&&c.price<=p.coins),
    ...characters.filter(c=>!p.ownedSkins.includes(c.id)&&
      (c.currency!=='coins'||c.price>p.coins)),
  ].slice(0,4);
  const featuredBoards=islands.map((island,index)=>({island,index}))
    .filter(({index})=>!p.ownedBoards.includes(index)).slice(0,2);
  const count=tab==='Characters'?allCharacters.length:tab==='Boards'?islands.length:
    tab==='Bombs'?bombProps.length:tab==='Flags'?flagProps.length:0;
  const pages=Math.ceil(count/6);
  const preview=()=>setShopMessage('Store checkout opens when the App Store and Google Play product IDs are connected.');
  const characterCards=<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
    {allCharacters.slice(page*6,(page+1)*6).map(c=><PremiumCharacterCard key={c.id} id={c.id} name={content.characterNames[c.id]??c.name} role={c.role}
      action={p.ownedSkins.includes(c.id)?'OWNED':c.price.toLocaleString()}
      currency={p.ownedSkins.includes(c.id)?undefined:c.currency}
      onPress={()=>dispatch({type:'buySkin',id:c.id})}/>)}
  </View>;
  return <Page title="Shop" active="Shop">
    <PremiumTabs tabs={tabs} selected={tab} onSelect={next=>{setTab(next);setPage(0)}}/>
    {pages>1&&<View style={{flexDirection:'row',justifyContent:'space-between',
      alignItems:'center',marginBottom:9}}>
      <Pressable disabled={page===0} onPress={()=>setPage(page-1)}
        style={{opacity:page===0?.4:1,backgroundColor:'#0d4670',borderRadius:10,
          paddingHorizontal:15,paddingVertical:2}}><Text style={{color:'#fff0b0',fontSize:22}}>‹</Text></Pressable>
      <Text style={{fontFamily:gameFonts.bold,color:'#fff0bd',fontSize:13}}>
        {tab.toUpperCase()} · {page+1}/{pages}</Text>
      <Pressable disabled={page>=pages-1} onPress={()=>setPage(page+1)}
        style={{opacity:page>=pages-1?.4:1,backgroundColor:'#0d4670',borderRadius:10,
          paddingHorizontal:15,paddingVertical:2}}><Text style={{color:'#fff0b0',fontSize:22}}>›</Text></Pressable>
    </View>}
    {tab==='Featured'&&<>
      <PremiumTitle title="Heroes to collect" light/>
      <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
        {featuredCharacters.map(c=><PremiumCharacterCard key={c.id} id={c.id}
          name={content.characterNames[c.id]??c.name} role={c.role}
          action={c.price.toLocaleString()} currency={c.currency}
          onPress={()=>dispatch({type:'buySkin',id:c.id})}/>)}
      </View>
      <Pill title="SEE ALL CHARACTERS" kind="cream" onPress={()=>setTab('Characters')}
        style={{height:42,marginBottom:12}}/>
      <PremiumTitle title="Island boards" light/>
      <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
        {featuredBoards.map(({island,index})=><PremiumPanel key={island.name} tone="ivory"
          style={{width:'48%'}}>
          <Image source={islandArt[index].island} resizeMode="contain"
            style={{width:'100%',height:105}}/>
          <Text numberOfLines={2} style={{fontFamily:gameFonts.bold,fontSize:14,
            color:'#4c301d',textAlign:'center',height:38}}>{island.name}</Text>
          <Pill title="BUY · 1,000" onPress={()=>dispatch({type:'buyBoard',island:index})}
            style={{height:35}}/>
        </PremiumPanel>)}
      </View>
      <Pill title="SEE ALL BOARDS" kind="cream" onPress={()=>setTab('Boards')}
        style={{height:42,marginBottom:12}}/>
      <PremiumPanel tone="navy">
        <View style={{flexDirection:'row',alignItems:'center'}}>
          <Image source={images.gh_home_mystery_chest_v2}
            style={{width:112,height:104}} resizeMode="contain"/>
          <View style={{flex:1,marginLeft:5}}>
            <Text style={{fontFamily:gameFonts.display,fontSize:23,color:'#ffe593',
              textShadowColor:'#d97d2b',textShadowRadius:5}}>VIP Island Bundle</Text>
            <Text style={{color:'#c8f3fa',fontSize:11,marginTop:3}}>
              {offer('vip_bundle')?.description??'Battle Pass + 500 Diamonds + 2,500 Gold'}</Text>
            <Text style={{color:'#fff3c9',fontFamily:gameFonts.bold,fontSize:14,marginTop:7}}>{offer('vip_bundle')?.priceLabel??'$7.99'}</Text>
          </View>
        </View>
        <Pill title="VIEW SPECIAL OFFER" onPress={()=>router.push('/offer')}
          style={{height:42,marginTop:8}}/>
      </PremiumPanel>
      <PremiumPanel tone="navy">
        <View style={{flexDirection:'row',alignItems:'center',marginBottom:8}}>
          <Image source={images.gh_home_season_icon} style={{width:82,height:78}} resizeMode="contain"/>
          <View style={{flex:1,marginLeft:5}}>
            <Text style={{fontWeight:'900',fontFamily:gameFonts.display,fontSize:24,color:'#fff0c1',textShadowColor:'#dca13e',textShadowRadius:3}}>Battle Pass</Text>
            <Text style={{color:'#c4f6ff',fontSize:12}}>Two reward tracks · one season</Text>
          </View>
        </View>
        <View style={{borderRadius:14,borderWidth:1,borderColor:'#ffe09b',backgroundColor:'#52367b',
          padding:9,marginBottom:7}}>
          <Text style={{color:'#ffe59d',fontFamily:gameFonts.display,fontSize:17,marginBottom:5}}>
            Premium rewards</Text>
          <View style={{flexDirection:'row',justifyContent:'space-around',alignItems:'center'}}>
            <Image source={images.gh_home_season_icon} resizeMode="contain" style={{width:36,height:34}}/>
            <Text style={{color:'white',fontFamily:gameFonts.bold,fontSize:12}}>Heroes</Text>
            <Image source={images.gh_figma_diamond_v2} resizeMode="contain" style={{width:34,height:32}}/>
            <Text style={{color:'white',fontFamily:gameFonts.bold,fontSize:12}}>Gems</Text>
            <Text style={{color:'#fff0ba',fontFamily:gameFonts.bold,fontSize:12}}>+ Boards</Text>
          </View>
        </View>
        <View style={{borderRadius:11,borderWidth:1,borderColor:'#86d9ee',backgroundColor:'#124a7a',
          padding:8,marginBottom:10}}>
          <Text style={{color:'#d8f8ff',fontFamily:gameFonts.display,fontSize:16}}>Free rewards</Text>
          <Text style={{color:'#eafaff',fontFamily:gameFonts.body,fontSize:12}}>Gold · Gems · Daily prizes</Text>
        </View>
        <View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:10,
          backgroundColor:'#082a54',borderRadius:12,padding:6,borderWidth:1,borderColor:'#ffe39a'}}>
          <CharacterAvatar id="santa" size={48}/>
          <Text style={{flex:1,color:'#fff4d1',fontFamily:gameFonts.bold,fontSize:12}}>
            SANTA GIFT · Included with Premium Battle Pass</Text>
        </View>
        <Pill title={p.battlePass?'ACTIVATED':`BATTLE PASS · ${offer('battle_pass')?.priceLabel??'$4.99'}`}
          onPress={()=>router.push('/offer')} style={{height:42}}/>
      </PremiumPanel>
      <PremiumPanel tone="ivory">
        <View style={{flexDirection:'row',alignItems:'center'}}>
          <Image source={images.gh_figma_diamond_v2} style={{width:65,height:65}} resizeMode="contain"/>
          <View style={{flex:1,marginLeft:7}}>
            <Text style={{fontWeight:'900',fontSize:19,color:'#3c315c'}}>500 Diamonds</Text>
            <Text style={{fontSize:12,color:'#665472'}}>Store pack · {offer('diamonds_500')?.priceLabel??'$4.99'}</Text>
          </View>
        </View>
        <Pill title="VIEW OFFER" onPress={()=>router.push('/offer')}
          kind="violet" style={{height:39,marginTop:6}}/>
      </PremiumPanel>
      <PremiumPanel tone="navy">
        <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
          {content.shareReward.imageUrl?<Image source={{uri:content.shareReward.imageUrl}}
            resizeMode="contain" style={{width:72,height:78}}/>:
            <CharacterAvatar id={(characters.find(c=>c.id===content.shareReward.characterId)?.id??'courier')}
              size={72}/>}
          <View style={{flex:1}}>
            <Text style={{fontFamily:gameFonts.display,color:'#fff0b6',fontSize:19}}>
              {content.shareReward.title}</Text>
            <Text style={{color:'#c7edf3',fontSize:11,marginTop:4}}>
              {content.shareReward.description}</Text>
          </View>
        </View>
        <Pill title={content.shareReward.enabled?'SHARE ON FACEBOOK':'FACEBOOK REWARD · COMING SOON'}
          kind="blue" onPress={async()=>{
            if(!content.shareReward.enabled||!/^https:\/\//.test(content.shareReward.facebookShareUrl)){
              setShopMessage('Facebook sharing needs a configured URL and reward verification.');return;}
            await Linking.openURL(content.shareReward.facebookShareUrl);
            setShopMessage('Share opened. The reward will unlock after the server verifies the post.');
          }} style={{height:41,marginTop:10}}/>
      </PremiumPanel>
    </>}
    {tab==='Characters'&&characterCards}
    {tab==='Boards'&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
      {islands.slice(page*6,(page+1)*6).map((island,index)=><PremiumPanel key={island.name} tone="ivory"
        style={{width:'48%'}}>
        <Image source={islandArt[page*6+index].island} style={{width:'100%',height:115}} resizeMode="contain"/>
        <Text numberOfLines={2} style={{fontWeight:'900',fontSize:14,color:'#4c301d',
          textAlign:'center',height:38}}>{island.name}</Text>
        <Text style={{fontSize:10,color:'#71573f',textAlign:'center',marginBottom:7}}>
          1,000 gold or stage 30</Text>
        <Pill title={p.ownedBoards.includes(page*6+index)?'OWNED':'BUY · 1,000'}
          onPress={()=>dispatch({type:'buyBoard',island:page*6+index})} style={{height:34,width:'100%'}}/>
      </PremiumPanel>)}
    </View>}
    {(tab==='Bombs'||tab==='Flags')&&<View style={{flexDirection:'row',
      flexWrap:'wrap',justifyContent:'space-between'}}>
      {(tab==='Bombs'?bombProps:flagProps).slice(page*6,(page+1)*6).map(item=>{
      const kind=tab==='Bombs'?'bomb':'flag',owned=p[kind==='bomb'?'ownedBombs':'ownedFlags'].includes(item.id);
      return <PremiumPanel key={item.id} tone="ivory" style={{width:'48%'}}>
        <Image source={kind==='bomb'?selectedBombArt(item.id):selectedFlagArt(item.id)}
          style={{width:'100%',height:105}} resizeMode="contain"/>
          <Text numberOfLines={2} style={{fontWeight:'900',fontSize:14,color:'#4c301d',
            textAlign:'center',height:38}}>{item.name}</Text>
          <Text style={{color:'#785e41',fontSize:10,marginBottom:7}}>Classic · Ranked · 2v2</Text>
          <Pill title={owned?'OWNED':`BUY · ${item.price}`}
            onPress={()=>dispatch({type:'buyProp',kind,id:item.id})}
            style={{height:34,width:'100%'}}/>
      </PremiumPanel>;
    })}</View>}
    {(tab==='Gold'||tab==='Passes')&&<View style={{flexDirection:'row',flexWrap:'wrap',
      justifyContent:'space-between'}}>
      {content.offers.filter(item=>tab==='Passes'?item.section==='Memberships':
        item.section==='Gold'||item.section==='Currency')
        .map(item=><OfferTile key={item.id} offer={item} onPress={preview}/>)}
    </View>}
    <PremiumPanel tone="ivory" style={{marginTop:6,marginBottom:20}}>
      <Pressable onPress={()=>dispatch({type:'daily'})}>
        <Text style={{fontWeight:'900',color:'#4c301d',fontSize:17}}>✦ Daily bonus</Text>
        <Text style={{color:'#6d5a45',marginTop:3}}>Claim your free reward</Text>
      </Pressable>
      <View style={{height:1,backgroundColor:'#cfb98b',marginVertical:12}}/>
      <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
        <Image source={images.gh_figma_diamond_v2} resizeMode="contain"
          style={{width:50,height:50}}/>
        <View style={{flex:1}}>
          <Text style={{fontFamily:gameFonts.bold,fontSize:16,color:'#4c3268'}}>
            20 Diamonds</Text>
          <Text style={{color:'#6d5a45',fontSize:12}}>Rewarded video · every 6 hours</Text>
        </View>
      </View>
      <Pill title={adLoading?'LOADING AD…':gemCooldown>0?`READY IN ${gemTime}`:
        'WATCH AD · +20 DIAMONDS'} kind="violet" onPress={async()=>{
          if(adLoading||gemCooldown>0)return;
          setAdLoading(true);
          setShopMessage('Loading reward ad…');
          const earned=await showRewardedDailyGemsAd();
          setAdLoading(false);
          if(earned){dispatch({type:'claimDailyAdGems'});setNow(Date.now());setShopMessage('');}
          else setShopMessage(getRewardedAdError());
        }} style={{height:42,marginTop:9,opacity:gemCooldown>0?.65:1}}/>
    </PremiumPanel>
    {testPromosEnabled&&tab==='Featured'&&<PremiumPanel tone="navy">
      <Text style={{fontFamily:gameFonts.display,fontSize:21,color:'#fff0b4'}}>
        PROMO CODE</Text>
      <Text style={{color:'#bce8ee',fontSize:12,marginTop:2}}>
        Have a code? Enter it here to claim your reward.</Text>
      <View style={{flexDirection:'row',gap:8,marginTop:10,alignItems:'center'}}>
        <TextInput value={promoCode} onChangeText={setPromoCode}
          autoCapitalize="characters" autoCorrect={false} maxLength={32}
          accessibilityLabel="Promo code" placeholder="ENTER CODE"
          placeholderTextColor="#82a7bf" style={{flex:1,height:45,borderRadius:13,
            borderWidth:2,borderColor:'#7de2ed',backgroundColor:'#092d56',
            color:'white',fontFamily:gameFonts.bold,fontSize:15,paddingHorizontal:11}}/>
        <Pill title="CLAIM" kind="gold" onPress={()=>dispatch({type:'redeemPromo',code:promoCode})}
          style={{width:93,height:45}}/>
      </View>
      {!!state.message&&/^(Promo claimed|Invalid promo code|This promo code|Promo codes)/.test(state.message)&&
        <Text style={{color:'#fff0b6',fontSize:12,marginTop:8}}>{state.message}</Text>}
    </PremiumPanel>}
    {state.message&&<Text style={{color:'#fff3b5',fontWeight:'900',textAlign:'center',marginBottom:20}}>{state.message}</Text>}
    {!!shopMessage&&<Text style={{color:'#fff3b5',fontFamily:gameFonts.bold,
      textAlign:'center',marginBottom:16}}>{shopMessage}</Text>}
  </Page>;
}
