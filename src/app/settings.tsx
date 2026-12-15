import React, {useEffect,useState} from 'react';
import {Alert,Pressable, Switch, TextInput, View} from 'react-native';
import {Text,useGameLanguage} from '../ui/language';
import {router, useLocalSearchParams} from 'expo-router';
import {Page, Panel, Pill, txt} from '../ui/Design';
import {useGame} from '../game/store';
import {auth,readCloudProfile,signInWithGoogle,signOutGoogle,writeCloudProfile} from '../game/firebaseAccount';
import {onAuthStateChanged} from 'firebase/auth';

export default function Settings(){
  const {fromMatch}=useLocalSearchParams<{fromMatch?:string}>();
  const {state,dispatch,cloudUid,connectCloud,disconnectCloud}=useGame(),p=state.profile;
  const language=useGameLanguage();
  const [name,setName]=useState(p.displayName);
  const [languageOpen,setLanguageOpen]=useState(false);
  const [accountEmail,setAccountEmail]=useState<string|null>(auth.currentUser?.email??null);
  const [accountBusy,setAccountBusy]=useState(false);
  const [accountError,setAccountError]=useState<string|null>(null);
  useEffect(()=>onAuthStateChanged(auth,user=>setAccountEmail(user?.email??null)),[]);
  const connectAccount=async()=>{
    if(accountBusy)return;
    setAccountBusy(true);setAccountError(null);
    try{
      const user=await signInWithGoogle();
      if(!user)return;
      const saved=await readCloudProfile(user.uid);
      if(!saved){
        await writeCloudProfile(user.uid,state.profile);
        await connectCloud(user.uid);
        Alert.alert('Cloud backup ready','Your current progress is now linked to this Google account.');
      }else{
        Alert.alert('Saved progress found','Choose which progress to keep. This replaces the other copy.',[
          {text:'Not now',style:'cancel'},
          {text:'Use this device',onPress:()=>{void (async()=>{
            try{await writeCloudProfile(user.uid,state.profile);await connectCloud(user.uid)}
            catch(error){setAccountError(String(error))}
          })()}},
          {text:'Restore cloud',onPress:()=>{void (async()=>{
            try{dispatch({type:'restoreCloud',profile:saved});await connectCloud(user.uid)}
            catch(error){setAccountError(String(error))}
          })()}},
        ]);
      }
    }catch(error){setAccountError(error instanceof Error?error.message:String(error))}
    finally{setAccountBusy(false)}
  };
  const logOut=async()=>{
    setAccountBusy(true);setAccountError(null);
    try{await disconnectCloud();await signOutGoogle()}
    catch(error){setAccountError(error instanceof Error?error.message:String(error))}
    finally{setAccountBusy(false)}
  };
  const level=(title:string,key:'musicVolume'|'effectsVolume'|'vfxLevel')=><View
    style={{marginTop:14}}>
    <View style={{flexDirection:'row',justifyContent:'space-between'}}>
      <Text style={txt(14,'#fff0c0')}>{title}</Text>
      <Text style={txt(14,'#b6f2f3')}>{Math.round(p[key]*100)}%</Text>
    </View>
    <View style={{flexDirection:'row',gap:5,marginTop:7}}>
      {Array.from({length:11},(_,i)=><Pressable key={i} accessibilityRole="button"
        accessibilityLabel={`${title} ${i*10} percent`}
        onPress={()=>dispatch({type:'setLevel',key,value:i/10})}
        style={{flex:1,height:20,borderRadius:4,borderWidth:1,borderColor:'#d5e9d5',
          backgroundColor:i/10<=p[key]?'#67e3e1':'#173956'}}/>)}
    </View>
  </View>;
  const row=(title:string,description:string,key:'musicEnabled'|'soundEffectsEnabled'|
    'hapticsEnabled'|'showPlayerCharacter'|'showRivalCharacter')=>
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
    <Panel>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:languageOpen}}
        onPress={()=>setLanguageOpen(open=>!open)}
        style={{minHeight:46,borderRadius:13,borderWidth:2,
          borderColor:'#fff0a2',backgroundColor:'#15446c',paddingHorizontal:13,
          flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
        <Text style={{color:'white',fontWeight:'900',fontSize:16}}>
          {p.language==='ka'?'ქართული':p.language==='ru'?'РУССКИЙ':'ENGLISH'}</Text>
        <Text style={{color:'#ffe5a1',fontSize:18}}>{languageOpen?'⌃':'⌄'}</Text>
      </Pressable>
      {languageOpen&&<View style={{gap:7,marginTop:8}}>
        {([['en','ENGLISH'],['ka','ქართული'],['ru','РУССКИЙ']] as const).map(([language,label])=><Pressable
          key={language} accessibilityRole="button" accessibilityState={{selected:p.language===language}}
          onPress={()=>{dispatch({type:'setLanguage',language});setLanguageOpen(false)}}
          style={{minHeight:42,borderRadius:11,borderWidth:2,
            borderColor:p.language===language?'#fff0a2':'#74cfdf',
            backgroundColor:p.language===language?'#b27416':'#15446c',
            alignItems:'center',justifyContent:'center'}}>
          <Text style={{color:'white',fontWeight:'900',fontSize:16}}>{label}</Text>
        </Pressable>)}
      </View>}
    </Panel>
    <Panel><Text style={txt(18)}>Sound & feedback</Text>
      {row('Music','Background soundtrack', 'musicEnabled')}
      {row('Sound effects','Moves and rewards', 'soundEffectsEnabled')}
      {row('Haptics','Touch feedback', 'hapticsEnabled')}
      {level('Music volume','musicVolume')}
      {level('Effects volume','effectsVolume')}
      {level('VFX intensity','vfxLevel')}
      <Text style={[txt(15,'#fff0c0'),{marginTop:17}]}>Match music theme</Text>
      <View style={{flexDirection:'row',gap:9,marginTop:8}}>
        {([1,2] as const).map(value=><Pressable key={value}
          onPress={()=>dispatch({type:'setMusicTheme',value})}
          style={{flex:1,height:40,borderRadius:12,backgroundColor:p.musicTheme===value?
            '#21abc2':'#19466a',borderWidth:2,borderColor:p.musicTheme===value?
            '#ffe69e':'#72cbd5',alignItems:'center',justifyContent:'center'}}>
          <Text style={txt(14,'#fff4cf')}>THEME {value}</Text>
        </Pressable>)}
      </View>
    </Panel>
    <Panel><Text style={txt(18)}>Board characters</Text>
      {row('Show my character','Keep the tile outline when hidden','showPlayerCharacter')}
      {row('Show rival character','Hide the opponent on the board','showRivalCharacter')}
    </Panel>
    <Panel><Text style={txt(18)}>Account</Text>
      <Text style={{color:'#c9e7fa',marginTop:9}}>Player code · {p.playerCode}</Text>
      <Text style={{color:'#bcd7e7',fontSize:12,marginTop:5}}>
        {cloudUid?'Progress is saved on this device and your Google account.':
          'Progress is currently saved on this device.'}</Text>
      <Text style={[txt(16,'#fff0c1'),{marginTop:14}]}>Player name</Text>
      <Text style={{color:'#b9dcea',fontSize:11,marginTop:3}}>
        {Math.max(0,2-p.nameChangesUsed)} free changes left · {p.nameCards} Name Change Cards
      </Text>
      <View style={{flexDirection:'row',alignItems:'center',gap:7,marginTop:8}}>
        <TextInput value={name} onChangeText={setName} maxLength={20}
          accessibilityLabel="Player name" placeholder={language==='ka'?'აირჩიე სახელი':
            language==='ru'?'Выберите имя':'Choose a name'}
          placeholderTextColor="#89aabc" style={{flex:1,color:'white',fontSize:16,
            backgroundColor:'#0a3157',borderWidth:2,borderColor:'#7dcdda',
            borderRadius:12,paddingHorizontal:12,height:43}}/>
        <Pill title="SAVE" kind="blue" onPress={()=>dispatch({type:'setDisplayName',name})}
          style={{width:72,height:43}}/>
      </View>
      {p.nameChangesUsed>=2&&<Pill title="NAME CHANGE CARD · 100 DIAMONDS"
        kind="violet" onPress={()=>dispatch({type:'buyNameCard'})}
        style={{height:43,marginTop:8}}/>}
      {!!state.message&&<Text style={{color:'#ffe49f',fontSize:11,marginTop:5}}>
        {state.message}</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel="Sign in with Google"
        disabled={accountBusy} onPress={()=>void connectAccount()}
        style={{marginTop:14,opacity:accountBusy?.55:1,
        height:43,borderRadius:15,borderWidth:2,borderColor:'#ffe3a3',backgroundColor:'#f4dfbc',
        alignItems:'center',justifyContent:'center'}}>
        <Text style={{fontWeight:'900',color:'#4a2811'}}>{accountBusy?'PLEASE WAIT':
          cloudUid?'CHANGE GOOGLE ACCOUNT':'SIGN IN WITH GOOGLE'}</Text>
      </Pressable>
      <Text style={{color:'#b9dcea',fontSize:11,marginTop:7}}>
        {accountEmail?`Signed in: ${accountEmail}`:'Sign in to back up and restore your progress.'}</Text>
      {accountError&&<Text style={{color:'#ffb7a4',fontSize:12,marginTop:7}}>{accountError}</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel="Log out"
        disabled={accountBusy||!accountEmail} onPress={()=>void logOut()}
        style={{marginTop:12,opacity:accountEmail&&!accountBusy?1:.55,
        height:40,borderRadius:15,borderWidth:2,borderColor:'#86def2',backgroundColor:'#176aa1',
        alignItems:'center',justifyContent:'center'}}>
        <Text style={{fontWeight:'900',color:'white'}}>LOG OUT</Text>
      </Pressable>
      <Text style={{color:'#b9dcea',fontSize:11,marginTop:7}}>
        Logging out keeps this device’s local progress.</Text>
    </Panel>
    <Panel><Text style={txt(18)}>Privacy</Text>
      <Text style={{color:'#c9e7fa',marginVertical:8}}>
        Read how local progress and online leaderboard data are handled.</Text>
      <Pill title="VIEW PRIVACY NOTICE" kind="blue" onPress={()=>router.push('/privacy')}
        style={{height:42}}/>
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
