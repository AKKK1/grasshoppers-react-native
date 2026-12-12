import React,{useState} from 'react';
import {Image, Pressable, View} from 'react-native';
import {Text} from '../ui/language';
import {router,useLocalSearchParams} from 'expo-router';
import {Page,Panel,Pill,txt} from '../ui/Design';
import {tileArt} from '../game/assets';
import {selectedFlagArt} from '../game/equipment';
import {useGame} from '../game/store';

const lessons={
  classic:[
    ['Open the first tile','Tap a hidden tile to reveal it. The first reveal is safe. Open several tiles quickly; the effect never locks the board.'],
    ['Read the clues','A number counts bombs in the eight tiles touching it, including diagonals. An empty tile has no adjacent bombs.'],
    ['Mark a bomb','Hold a hidden tile, right click on desktop, or use Flag mode. A flag marks your deduction; it does not open the tile.'],
    ['Win the board','Reveal every safe tile. You do not need to flag every bomb. If you hit a bomb, use an available revive or try again.'],
  ],
  ranked:[
    ['Two players, one board','You begin at the bottom; your rival begins at the top. The board has your 40% zone, a shared 20% center, and the rival 40% zone.'],
    ['Reach the center','Reveal 75% of the safe tiles in your own zone to unlock the shared center. Reaching it first wins a tie.'],
    ['Cross the center','Reveal 75% of the safe tiles in the shared center to enter your rival’s zone. The timer and both scores stay visible.'],
    ['Score fairly','Opening a numbered tile gives its number in points. An empty tile gives 0.3. Flags give no points. The higher score wins when every safe tile is open.'],
    ['Earn more RP','Your own revealed tiles determine the win bonus: under 60% earns normal RP, 60–89% earns ×3, and 90% or more earns ×9. Your rival’s openings do not count.'],
    ['Avoid bombs','A bomb stuns you and consumes an attempt. The rival keeps playing during the stun. The countdown starts both sides together.'],
  ],
} as const;

export default function Rules(){
  const {intro,mode}=useLocalSearchParams<{intro?:string;mode?:string}>();
  const {dispatch}=useGame();
  const [lessonMode,setLessonMode]=useState<'classic'|'ranked'>(mode==='ranked'?'ranked':'classic');
  const [step,setStep]=useState(0);
  const [opened,setOpened]=useState(false),[flagged,setFlagged]=useState(false);
  const steps=lessons[lessonMode],current=steps[step];
  const select=(next:'classic'|'ranked')=>{setLessonMode(next);setStep(0)};
  const finish=()=>{dispatch({type:'completeTutorial'});router.replace('/')};
  return <Page title={intro==='1'?'Welcome, Explorer':'Game Rules'} active="More">
    <Panel>
      <Text style={txt(22,'#fff0b8')}>Choose a mode</Text>
      <View style={{flexDirection:'row',gap:9,marginTop:12}}>
        {(['classic','ranked'] as const).map(item=><Pill key={item}
          title={item==='classic'?'CLASSIC':'RANKED'}
          kind={lessonMode===item?'gold':'blue'} onPress={()=>select(item)}
          style={{flex:1,height:45}}/>)}
      </View>
    </Panel>
    <Panel style={{minHeight:188}}>
      <Text style={{color:'#8eeaf0',fontWeight:'900',letterSpacing:2}}>
        {lessonMode.toUpperCase()} · {step+1}/{steps.length}</Text>
      <Text style={[txt(24,'#fff0b8'),{marginTop:11}]}>{current[0]}</Text>
      <Text style={{color:'#d7eff4',fontSize:15,lineHeight:23,marginTop:9}}>{current[1]}</Text>
    </Panel>
    {lessonMode==='ranked'&&<Panel style={{alignItems:'center'}}>
      <Text style={txt(17,'#fff0b8')}>One board · three zones</Text>
      <View style={{width:'100%',marginTop:11,borderWidth:2,borderColor:'#ffe19b',
        borderRadius:12,overflow:'hidden'}}>
        {([
          ['RIVAL 40%','Rival starts here','#4b275b',step>=2],
          ['SHARED 20%','Unlock after 75% of your side','#765322',step>=1],
          ['YOUR 40%','Open 75% to reach the center','#0b5872',true],
        ] as const).map(([title,detail,color,active])=><View key={title}
          style={{minHeight:title.startsWith('SHARED')?52:72,backgroundColor:color,
            borderBottomWidth:1,borderColor:'#ffe19b66',paddingHorizontal:12,
            justifyContent:'center',opacity:active?1:.55}}>
          <Text style={{color:'#fff0bc',fontSize:16,fontWeight:'900'}}>{title}</Text>
          <Text style={{color:'#e0f0f3',fontSize:11,marginTop:2}}>{detail}</Text>
        </View>)}
      </View>
      {step>=3&&<View style={{flexDirection:'row',gap:8,marginTop:10}}>
        {[['1','+1'],['2','+2'],['3','+3'],['EMPTY','+0.3']].map(([tile,points])=><View
          key={tile} style={{flex:1,backgroundColor:'#102b51',borderColor:'#85dce4',
            borderWidth:1,borderRadius:9,padding:7,alignItems:'center'}}>
          <Text style={{color:'#fff0bc',fontWeight:'900'}}>{tile}</Text>
          <Text style={{color:'#8cf1da',fontSize:11}}>{points}</Text>
        </View>)}
      </View>}
    </Panel>}
    {lessonMode==='classic'&&<Panel style={{alignItems:'center'}}>
      <Text style={txt(17,'#fff0b8')}>Try a 3 × 3 board</Text>
      <Text style={{color:'#d2eaf3',marginTop:5,textAlign:'center'}}>
        {opened?flagged?'Safe tiles open · bomb marked':
          'Hold the bottom right tile to flag the bomb':'Tap a safe tile to open it'}</Text>
      <View style={{width:210,flexDirection:'row',flexWrap:'wrap',marginTop:12}}>
        {Array.from({length:9},(_,index)=>{
          const mine=index===8,revealed=opened&&!mine;
          return <Pressable key={index} onPress={()=>{if(!mine)setOpened(true)}}
            onLongPress={()=>{if(mine&&opened)setFlagged(true)}}
            {...({onContextMenu:(event:any)=>{event.preventDefault?.();
              if(mine&&opened)setFlagged(true)}} as any)}
            style={{width:70,height:70,alignItems:'center',justifyContent:'center'}}>
            <Image source={revealed?tileArt[1].opened:tileArt[1].closed}
              resizeMode="stretch" style={{position:'absolute',width:70,height:70}}/>
            {revealed&&[4,5,7].includes(index)&&<Text style={txt(27,'#62dcff')}>1</Text>}
            {mine&&flagged&&<Image source={selectedFlagArt('obsidian')}
              resizeMode="contain" style={{width:57,height:57}}/>}
          </Pressable>;
        })}
      </View>
      {opened&&!flagged&&<Pill title="PLACE FLAG ON BOMB" kind="blue"
        onPress={()=>setFlagged(true)} style={{height:42,marginTop:10}}/>}
    </Panel>}
    <View style={{flexDirection:'row',gap:8,marginBottom:8}}>
      {step>0&&<Pill title="BACK" kind="cream" onPress={()=>setStep(step-1)}
        style={{flex:1,height:47}}/>}
      <Pill title={step<steps.length-1?'NEXT':intro==='1'?'START PLAYING':'DONE'}
        onPress={()=>step<steps.length-1?setStep(step+1):intro==='1'?finish():router.back()}
        style={{flex:2,height:47}}/>
    </View>
    {intro==='1'&&<Pressable onPress={finish} style={{padding:10,alignItems:'center'}}>
      <Text style={{color:'#c7eaf4',fontWeight:'800'}}>SKIP FOR NOW</Text>
    </Pressable>}
  </Page>;
}
