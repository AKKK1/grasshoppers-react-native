import React,{useEffect,useRef,useState} from 'react';
import {Image, Share, TextInput, View} from 'react-native';
import {Text} from '../ui/language';
import {router} from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {LinearGradient} from 'expo-linear-gradient';
import {Page,Panel,Pill,txt} from '../ui/Design';
import {images,islandArt} from '../game/assets';
import {useGame} from '../game/store';
import {duoAvailable,getDuoSocket,leaveDuo} from '../game/duoSocket';

type Lobby={code:string;host:string;players:{code:string;name:string;skin:string}[];capacity:number};
export default function Room(){
  const {state}=useGame(),p=state.profile;
  const [lobby,setLobby]=useState<Lobby|null>(null);
  const [input,setInput]=useState('');
  const [message,setMessage]=useState('');
  const [connected,setConnected]=useState(()=>Boolean(getDuoSocket()?.connected));
  const matchStarted=useRef(false);
  useEffect(()=>{
    const socket=getDuoSocket();if(!socket)return;
    const onConnect=()=>setConnected(true);
    const onDisconnect=()=>setConnected(false);
    const onState=(next:Lobby)=>setLobby(next);
    const onStart=()=>{matchStarted.current=true;router.replace('/duo-match')};
    socket.on('connect',onConnect);socket.on('disconnect',onDisconnect);
    socket.on('room:state',onState);socket.on('match:start',onStart);
    if(!socket.connected)socket.connect();
    return()=>{socket.off('connect',onConnect);socket.off('disconnect',onDisconnect);
      socket.off('room:state',onState);socket.off('match:start',onStart);
      if(!matchStarted.current)leaveDuo();};
  },[]);
  const request=(event:'room:create'|'room:join'|'room:start',extra={})=>{
    const socket=getDuoSocket();if(!socket?.connected){setMessage('Game server is offline');return;}
    socket.emit(event,{code:p.playerCode,name:p.displayName,skin:p.selectedSkin,
      rating:p.rankedRating,...extra},
      (result:{ok:boolean;error?:string})=>setMessage(result.ok?'':result.error||'Could not join room'));
  };
  return <Page title="Private Room" active="Social">
    <Panel style={{alignItems:'center'}}>
      <View style={{width:'100%',height:219,borderRadius:18,overflow:'hidden',
        borderWidth:2,borderColor:'#f9dc8f',backgroundColor:'#1b729b'}}>
        <Image source={islandArt[0].bg} resizeMode="cover" style={{position:'absolute',
          width:'100%',height:'100%'}}/>
        <LinearGradient colors={['#0e496610','#0a315998','#061f47da']}
          style={{position:'absolute',width:'100%',height:'100%'}}/>
        <Image source={require('../../assets/game/room_concept_pair_v2.webp')}
          resizeMode="contain" style={{position:'absolute',left:0,top:0,
            width:'100%',height:'100%'}}/>
        <View style={{position:'absolute',left:'27%',right:'27%',top:64,height:96,
          borderRadius:19,borderWidth:3,borderColor:'#ffdf87',overflow:'hidden',
          shadowColor:'#ffe28c',shadowOpacity:.9,shadowRadius:10}}>
          <LinearGradient colors={['#2bd4d3','#146eaa','#0b376c']}
            style={{flex:1,alignItems:'center',justifyContent:'center'}}>
            <Image source={images.gh_figma_diamond_v2} resizeMode="contain"
              style={{width:29,height:26,marginBottom:1}}/>
            <Text style={{color:'#fff2be',fontSize:11,fontWeight:'900',letterSpacing:1}}>
              {lobby?'ROOM ID':'PRIVATE ROOM'}</Text>
            <Text style={{color:'white',fontSize:lobby?26:17,fontWeight:'900',
              letterSpacing:lobby?2:0}}>{lobby?.code??'PLAY TOGETHER'}</Text>
          </LinearGradient>
        </View>
      </View>
      <Text style={[txt(20,'#fff0b9'),{textAlign:'center'}]}>Play with your crew</Text>
      <Text style={{color:'#d2ecf5',marginTop:6,textAlign:'center'}}>
        2 players play 1v1. With 4 players, the room becomes 2v2.</Text>
      {!duoAvailable()&&<Text style={{color:'#ffd39b',marginTop:10,textAlign:'center'}}>
        Start the game server to create a room.</Text>}
    </Panel>
    {!lobby&&<Panel>
      <Pill title="CREATE ROOM" onPress={()=>request('room:create')}
        style={{height:48,opacity:connected?1:.5}}/>
      <Text style={[txt(15,'#fff0b9'),{marginTop:18}]}>Join by room ID</Text>
      <TextInput value={input} onChangeText={setInput} keyboardType="number-pad"
        maxLength={6} placeholder="6-digit ID" placeholderTextColor="#63869a"
        accessibilityLabel="Room ID" style={{height:47,marginTop:8,backgroundColor:'#fff8e8',
          borderWidth:2,borderColor:'#ffe29b',borderRadius:13,paddingHorizontal:15,
          color:'#16324d',fontSize:21,fontWeight:'900',letterSpacing:3}}/>
      <Pill title="JOIN ROOM" kind="blue" onPress={()=>request('room:join',{roomCode:input.trim()})}
        style={{height:47,marginTop:10,opacity:connected&&input.length===6?1:.5}}/>
    </Panel>}
    {lobby&&<Panel>
      <Text style={txt(16,'#c8ecf6')}>ROOM ID</Text>
      <Text selectable style={[txt(38,'#ffe497'),{textAlign:'center',letterSpacing:5,marginTop:4}]}>
        {lobby.code}</Text>
      <View style={{flexDirection:'row',gap:8,marginTop:10}}>
        <Pill title="COPY ID" kind="cream" onPress={()=>void Clipboard.setStringAsync(lobby.code)}
          style={{flex:1,height:42}}/>
        <Pill title="SHARE" kind="blue" onPress={()=>void Share.share({message:
          `Join my Grasshoppers room with ID ${lobby.code}`})} style={{flex:1,height:42}}/>
      </View>
      <Text style={[txt(17,'#fff0b9'),{marginTop:20}]}>Players · {lobby.players.length}/4</Text>
      {lobby.players.map((player,index)=><View key={player.code} style={{backgroundColor:'#103b61',
        borderWidth:1,borderColor:'#75dce4',borderRadius:12,padding:10,marginTop:7}}>
        <Text style={txt(15,'#fff4d1')}>
          {index+1}. {player.code}{player.code===p.playerCode?' · YOU':''}</Text>
      </View>)}
      {lobby.host===p.playerCode&&<Pill title={lobby.players.length===4?'START 2v2':
        lobby.players.length===2?'START 1v1':'WAITING FOR A FRIEND'}
        onPress={()=>request('room:start')} style={{height:50,marginTop:17,
          opacity:[2,4].includes(lobby.players.length)?1:.5}}/>}
      {lobby.host!==p.playerCode&&<Text style={{color:'#d0e7f0',marginTop:16,
        textAlign:'center'}}>Waiting for the host to start</Text>}
    </Panel>}
    {!!message&&<Text style={{color:'#ffd69c',textAlign:'center'}}>{message}</Text>}
    <Pill title="LEAVE ROOM" kind="cream" onPress={()=>{leaveDuo();router.replace('/friends')}}
      style={{height:44}}/>
  </Page>;
}
