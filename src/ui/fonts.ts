import {useFonts} from 'expo-font';
import {LuckiestGuy_400Regular} from '@expo-google-fonts/luckiest-guy/400Regular';
import {Fredoka_600SemiBold} from '@expo-google-fonts/fredoka/600SemiBold';
import {Fredoka_700Bold} from '@expo-google-fonts/fredoka/700Bold';

export const gameFonts={display:'LuckiestGuy_400Regular',body:'Fredoka_600SemiBold',bold:'Fredoka_700Bold'} as const;

export function useGameFonts(){
  const [loaded,error]=useFonts({LuckiestGuy_400Regular,Fredoka_600SemiBold,Fredoka_700Bold});
  return loaded||!!error;
}
