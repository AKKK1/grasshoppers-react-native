import React from 'react';
import {Text} from 'react-native';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';

export default function Settings(){
  const {state}=useGame();
  return <Page title="Settings">
    <Panel><Text style={txt(18)}>Account</Text>
      <Text style={{color:'#c9e7fa',marginTop:9}}>Local profile · {state.profile.playerCode}</Text>
      <Text style={{color:'#bcd7e7',fontSize:12,marginTop:5}}>Progress is saved on this device.</Text>
    </Panel>
    <Panel><Text style={txt(18)}>Privacy</Text>
      <Text style={{color:'#c9e7fa',marginVertical:8}}>This offline version stores your game progress locally. No account data is uploaded by this app.</Text>
    </Panel>
    <Panel><Text style={txt(18)}>Online account</Text>
      <Text style={{color:'#c9e7fa',marginVertical:8}}>Google sign-in and sign-out require the game account service. They will become available when that service is connected.</Text>
    </Panel>
    <Pill title="BACK TO HOME" onPress={()=>router.replace('/')} style={{height:48}}/>
  </Page>;
}
