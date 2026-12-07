import React from 'react';
import {Text} from 'react-native';
import {router} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';

export default function Friends(){
  const {state}=useGame();
  return <Page title="Friends" active="Friends">
    <Panel><Text style={txt(18)}>Your friend code</Text>
      <Text style={[txt(26,'#ffe775'),{marginTop:8}]}>{state.profile.playerCode}</Text>
    </Panel>
    <Panel><Text style={{color:'#d8effc',lineHeight:22}}>Friend search, invites and room codes require the match server. Share your player code from your profile in the meantime.</Text></Panel>
    <Pill title="OPEN PROFILE" onPress={()=>router.push('/profile')} style={{height:48}}/>
  </Page>;
}
