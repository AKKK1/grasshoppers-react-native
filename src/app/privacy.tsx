import React from 'react';
import {} from 'react-native';
import {Text} from '../ui/language';
import {Page,Panel,txt} from '../ui/Design';

const sections:[string,string][]=[
  ['What stays on your device','The game saves your player code, chosen name, progress, currency, equipment, settings, missions and match history in local app storage so you can resume play.'],
  ['Online features','When the development server is configured, ranked results send your player code, chosen name, character, region, match result and rating data to the leaderboard service. Friend requests use player codes. Private rooms send player codes, names, selected characters and moves to the room server and other room players.'],
  ['How data is used','This information supports game progress, matching, room play, friend requests and leaderboards. A public leaderboard can show your chosen name, character, region and rank.'],
  ['Your choices','You can change your player name and character in the game. Removing the app’s local data removes the local profile. Server-side deletion and account export are not yet available in this development build.'],
  ['Ads and sign-in','Rewarded ads and Google sign-in are not connected in this build. The game does not grant an ad reward until an ad provider confirms completion. If those services are added, this notice must be updated before release.'],
  ['Policy status','This is an in-app development privacy notice. The game operator must add a contact address, hosting details, retention periods and a public policy URL before store release.'],
];

export default function Privacy(){return <Page title="Privacy" active="More">
  <Panel><Text style={txt(23,'#fff0b8')}>Grasshoppers vs Mines</Text>
    <Text style={{color:'#bde8f1',marginTop:5}}>Privacy notice · 12 December 2026</Text>
  </Panel>
  {sections.map(([title,body])=><Panel key={title}>
    <Text style={txt(18,'#fff0b8')}>{title}</Text>
    <Text style={{color:'#d3ecf3',lineHeight:21,marginTop:8}}>{body}</Text>
  </Panel>)}
</Page>}
