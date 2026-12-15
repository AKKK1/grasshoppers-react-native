import React from 'react';
import {Stack} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {GameProvider} from '../game/store';
import {useGameFonts} from '../ui/fonts';

export default function RootLayout(){
  const fontsReady=useGameFonts();
  if(!fontsReady)return null;
  return <GestureHandlerRootView style={{flex:1}}><GameProvider>
    <StatusBar hidden />
    <Stack screenOptions={{headerShown:false,animation:'fade',animationTypeForReplace:'push',
      contentStyle:{backgroundColor:'#0a2545'}}}/>
  </GameProvider></GestureHandlerRootView>;
}
