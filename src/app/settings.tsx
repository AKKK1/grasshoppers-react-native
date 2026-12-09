import React from 'react';
import {Switch, Text, View} from 'react-native';
import {router, useLocalSearchParams} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';

export default function Settings(){
  const {fromMatch}=useLocalSearchParams<{fromMatch?:string}>();
  const {state,dispatch}=useGame(),p=state.profile;
  const row=(title:string,description:string,key:'musicEnabled'|'soundEffectsEnabled'|'hapticsEnabled')=>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',
      paddingVertical:9,borderBottomWidth:1,borderBottomColor:'#fff5cf29'}}>
      <View style={{flex:1,marginRight:10}}>
        <Text style={txt(15,'#fff0c0')}>{title}</Text>
        <Text style={{color:'#b9dcea',fontSize:11,marginTop:2}}>{description}</Text>
      </View>
      <Switch accessibilityLabel={title} value={p[key]}
        onValueChange={()=>dispatch({type:'toggleSetting',key})}
        trackColor={{false:'#314867',true:'#39adba'}} thumbColor={p[key]?'#ffe28d':'#a9b6c7'}/>
    </View>;
  return <Page title="Settings">
    <Panel><Text style={txt(18)}>Sound & feedback</Text>
      {row('Music','Background soundtrack', 'musicEnabled')}
      {row('Sound effects','Moves and rewards', 'soundEffectsEnabled')}
      {row('Haptics','Touch feedback', 'hapticsEnabled')}
      <Text style={{color:'#a9c9d9',fontSize:11,marginTop:9}}>
        Sound effects and touch feedback work in matches. Background music needs a soundtrack.</Text>
    </Panel>
    <Panel><Text style={txt(18)}>Account</Text>
      <Text style={{color:'#c9e7fa',marginTop:9}}>Local profile · {p.playerCode}</Text>
      <Text style={{color:'#bcd7e7',fontSize:12,marginTop:5}}>
        Progress is saved on this device.</Text>
      <View accessibilityLabel="Google sign-in unavailable" style={{marginTop:14,opacity:.55,
        height:43,borderRadius:15,borderWidth:2,borderColor:'#ffe3a3',backgroundColor:'#f4dfbc',
        alignItems:'center',justifyContent:'center'}}>
        <Text style={{fontWeight:'900',color:'#4a2811'}}>SIGN IN WITH GOOGLE</Text>
      </View>
      <Text style={{color:'#b9dcea',fontSize:11,marginTop:7}}>
        Sign-in needs the Google OAuth client and account service.</Text>
      <View accessibilityLabel="Log out unavailable" style={{marginTop:12,opacity:.55,
        height:40,borderRadius:15,borderWidth:2,borderColor:'#86def2',backgroundColor:'#176aa1',
        alignItems:'center',justifyContent:'center'}}>
        <Text style={{fontWeight:'900',color:'white'}}>LOG OUT</Text>
      </View>
      <Text style={{color:'#b9dcea',fontSize:11,marginTop:7}}>No online account is signed in.</Text>
    </Panel>
    <Panel><Text style={txt(18)}>Privacy</Text>
      <Text style={{color:'#c9e7fa',marginVertical:8}}>
        Game progress is stored locally. This build does not upload account data.</Text>
    </Panel>
    {fromMatch==='1'&&state.match&&<Panel>
      <Text style={txt(16,'#fff0c0')}>
        {state.match.mode==='ranked'||state.match.mode==='2v2'?
          'Online match continues while Settings is open.':
          'Solo match paused while Settings is open.'}
      </Text>
    </Panel>}
    <Pill title={fromMatch==='1'&&state.match?'BACK TO MATCH':'BACK TO HOME'}
      onPress={()=>fromMatch==='1'&&state.match?router.back():router.replace('/')}
      style={{height:48}}/>
  </Page>;
}
