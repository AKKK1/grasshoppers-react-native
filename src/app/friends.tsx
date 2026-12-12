import React, {useCallback, useEffect, useState} from 'react';
import {Image, Pressable, Share, TextInput, View} from 'react-native';
import {Text} from '../ui/language';
import {router,useLocalSearchParams} from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';
import {images} from '../game/assets';
import {FriendsState, acceptFriendRequest, fetchFriendState, rankApiConfigured,
  sendFriendRequest} from '../game/rankApi';

export default function Social(){
  const {ref}=useLocalSearchParams<{ref?:string}>();
  const {state,dispatch}=useGame();
  const [friendCode,setFriendCode]=useState(/^GH-\d{6}$/.test(ref||'')?ref!:'');
  const [online,setOnline]=useState<FriendsState>({incoming:[],outgoing:[],friends:[]});
  const [syncStatus,setSyncStatus]=useState('');
  const refresh=useCallback(async()=>{
    if(!rankApiConfigured)return;
    try{setOnline(await fetchFriendState(state.profile.playerCode));
      setSyncStatus('Online friend requests are live');
    }catch{setSyncStatus('Friend server unavailable · retrying')}
  },[state.profile.playerCode]);
  useEffect(()=>{const first=setTimeout(()=>void refresh(),0);
    const timer=setInterval(()=>void refresh(),15000);
    return()=>{clearTimeout(first);clearInterval(timer)}},[refresh]);
  const shareInvite=(code:string)=>void Share.share({message:
    `Join me in Grasshoppers vs Mines! My player code is ${state.profile.playerCode}. Your code: ${code}.`});
  const shareReferral=()=>void Share.share({message:
    `Join me in Grasshoppers vs Mines! Use my invite code ${state.profile.playerCode}. `+
    `Open grasshoppers://friends?ref=${state.profile.playerCode}`});
  const send=async()=>{
    const code=friendCode.trim().toUpperCase();
    if(!/^GH-\d{6}$/.test(code)||code===state.profile.playerCode){
      setSyncStatus('Enter another player code like GH-123456');return;
    }
    if(!rankApiConfigured){dispatch({type:'prepareFriendRequest',code});setFriendCode('');return}
    try{await sendFriendRequest(state.profile.playerCode,code);
      setFriendCode('');setSyncStatus('Friend request sent');void refresh();
    }catch{setSyncStatus('Could not send request. Try again.')}
  };
  const accept=async(code:string)=>{
    try{await acceptFriendRequest(state.profile.playerCode,code);
      setSyncStatus(`${code} added as a friend`);void refresh();
    }catch{setSyncStatus('Could not accept request. Try again.')}
  };
  return <Page title="Social" active="Social">
    <Panel><Text style={txt(21,'#fff1bd')}>Play together</Text>
      <Text style={{color:'#d8effc',marginTop:7,lineHeight:20}}>
        Invite friends to a private match or join with a room code.</Text>
      <View style={{flexDirection:'row',gap:9,marginTop:16}}>
        <View style={{flex:1,alignItems:'center'}}>
          <Image source={images.ui_icon_friends_v3} resizeMode="contain"
            style={{width:75,height:68}}/>
          <Pill title="CREATE ROOM" onPress={()=>router.push('/room?intent=create')}
            style={{height:46,width:'100%',marginTop:7}}/>
        </View>
        <View style={{flex:1,alignItems:'center'}}>
          <Image source={images.ui_icon_2v2_v3} resizeMode="contain"
            style={{width:75,height:68}}/>
          <Pill title="JOIN BY CODE" kind="blue"
            onPress={()=>router.push('/room?intent=join')}
            style={{height:46,width:'100%',marginTop:7}}/>
        </View>
      </View>
    </Panel>
    <Panel><Text style={txt(18,'#fff1bd')}>Your player code</Text>
      <Text style={[txt(26,'#ffe775'),{marginTop:8,textAlign:'center'}]}>
        {state.profile.playerCode}</Text>
      <Pill title="COPY PLAYER CODE" kind="cream"
        onPress={()=>{void Clipboard.setStringAsync(state.profile.playerCode)}}
        style={{height:42,marginTop:10}}/>
      <Pill title="SHARE INVITE LINK" kind="blue" onPress={shareReferral}
        style={{height:42,marginTop:8}}/>
    </Panel>
    <Panel><Text style={txt(19,'#fff1bd')}>Send a friend request</Text>
      <Text style={{color:'#c6eaf1',fontSize:12,marginTop:4}}>
        Enter their player code. Incoming and sent requests update automatically when the server is connected.</Text>
      <View style={{flexDirection:'row',gap:7,marginTop:12}}>
        <TextInput value={friendCode} onChangeText={setFriendCode}
          placeholder="GH-123456" placeholderTextColor="#789cae"
          autoCapitalize="characters" maxLength={9} accessibilityLabel="Friend player code"
          style={{flex:1,height:44,borderRadius:12,borderWidth:2,borderColor:'#92dde2',
            backgroundColor:'#fff8e9',color:'#193d57',fontWeight:'900',paddingHorizontal:12}}/>
        <Pill title={rankApiConfigured?'SEND':'PREPARE'} onPress={()=>void send()}
          style={{height:44,width:103}}/>
      </View>
      <Pill title="SAVE CODE AS CONTACT" kind="cream"
        onPress={()=>{dispatch({type:'addFriend',code:friendCode});
          if(/^GH-\d{6}$/i.test(friendCode.trim()))setFriendCode('')}}
        style={{height:38,marginTop:8}}/>
      {Boolean(state.message)&&<Text style={{color:'#ffe394',fontSize:12,marginTop:7}}>{state.message}</Text>}
      {Boolean(syncStatus)&&<Text style={{color:'#c9f2ef',fontSize:12,marginTop:7}}>{syncStatus}</Text>}
      {state.profile.pendingFriendRequests.map(code=><View key={code}
        style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',
          backgroundColor:'#123559',borderRadius:12,padding:10,marginTop:8,
          borderWidth:1,borderColor:'#8ddfe3'}}>
        <View><Text style={{color:'#fff0b7',fontWeight:'900'}}>{code}</Text>
          <Text style={{color:'#bfe6ee',fontSize:11}}>Prepared locally</Text></View>
        <Pressable onPress={()=>shareInvite(code)} style={{padding:7}}>
          <Text style={{color:'#ffe49c',fontWeight:'900'}}>SHARE</Text></Pressable>
        <Pressable onPress={()=>dispatch({type:'cancelFriendRequest',code})} style={{padding:7}}>
          <Text style={{color:'#ffd19c',fontWeight:'900'}}>CANCEL</Text></Pressable>
      </View>)}
    </Panel>
    <Panel><Text style={txt(19,'#fff1bd')}>Friend requests</Text>
      {online.incoming.length===0&&<Text style={{color:'#c8e5ef',marginTop:8}}>
        No incoming requests.</Text>}
      {online.incoming.map(code=><View key={code} style={{flexDirection:'row',
        alignItems:'center',justifyContent:'space-between',marginTop:8}}>
        <Text style={txt(14,'#fff0b7')}>{code}</Text>
        <Pill title="ACCEPT" onPress={()=>void accept(code)} style={{width:95,height:36}}/>
      </View>)}
      {online.outgoing.length>0&&<Text style={{color:'#ffe49d',marginTop:11}}>
        SENT · {online.outgoing.join(', ')}</Text>}
    </Panel>
    <Panel><Text style={txt(19,'#fff1bd')}>Your friends</Text>
      {online.friends.length===0&&state.profile.friends.length===0&&
        <Text style={{color:'#c8e5ef',marginTop:12}}>No friends yet.</Text>}
      {online.friends.map(code=><View key={code} style={{borderRadius:12,
        backgroundColor:'#123559',padding:10,marginTop:8,borderWidth:1,
        borderColor:'#8ddfe3'}}><Text style={txt(14,'#fff0b7')}>{code} · ONLINE FRIEND</Text>
      </View>)}
      {state.profile.friends.length>0&&<Text style={{color:'#c6eaf1',marginTop:10}}>
        SAVED CONTACTS</Text>}
      {state.profile.friends.map(friend=><View key={friend.code}
        style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',
          backgroundColor:'#123559',borderRadius:12,padding:10,marginTop:8,
          borderWidth:1,borderColor:'#8ddfe3'}}>
        <View><Text style={{color:'#fff0b7',fontWeight:'900'}}>{friend.alias}</Text>
          <Text style={{color:'#bfe6ee',fontSize:11}}>{friend.code} · Saved locally</Text></View>
        <Pressable onPress={()=>dispatch({type:'removeFriend',code:friend.code})}
          accessibilityRole="button" accessibilityLabel={`Remove ${friend.alias}`}
          style={{padding:7}}><Text style={{color:'#ffd19c',fontWeight:'900'}}>REMOVE</Text></Pressable>
      </View>)}
    </Panel>
    <Pill title="LIVE LEADERBOARDS" onPress={()=>router.push('/leaderboard')}
      style={{height:48,marginBottom:10}}/>
    <Pill title="OPEN PROFILE" onPress={()=>router.push('/profile')} style={{height:48}}/>
  </Page>;
}
