import React from 'react';
import {Text} from 'react-native';
import {Page, Panel, txt} from '../ui/Design';

export default function History(){return <Page title="Match History">
  <Panel><Text style={txt(20)}>Ranked history</Text>
    <Text style={{color:'#d1eaf8',marginTop:10,lineHeight:21}}>Ranked 1v1 and 2v2 matches will appear here once online matchmaking is connected. Journey and Classic matches are excluded from this list.</Text>
  </Panel>
</Page>}
