import {useFonts} from 'expo-font';
import {LuckiestGuy_400Regular} from '@expo-google-fonts/luckiest-guy/400Regular';
import {Fredoka_600SemiBold} from '@expo-google-fonts/fredoka/600SemiBold';
import {Fredoka_700Bold} from '@expo-google-fonts/fredoka/700Bold';

export const gameFonts={display:'LuckiestGuy_400Regular',body:'Fredoka_600SemiBold',
  bold:'Fredoka_700Bold',georgianBody:'NotoSansGeorgian_Bold',
  georgianDisplay:'NotoSansGeorgian_CondensedBlack',
  russianBody:'NotoSansCyrillic_Bold',
  russianDisplay:'NotoSansCyrillic_CondensedBlack'} as const;

export function useGameFonts(){
  const [loaded,error]=useFonts({LuckiestGuy_400Regular,Fredoka_600SemiBold,Fredoka_700Bold,
    NotoSansGeorgian_Bold:require('../../assets/fonts/NotoSansGeorgian-Bold.ttf'),
    NotoSansGeorgian_CondensedBlack:require('../../assets/fonts/NotoSansGeorgian-CondensedBlack.ttf'),
    NotoSansCyrillic_Bold:require('../../assets/fonts/NotoSansCyrillic-Bold.ttf'),
    NotoSansCyrillic_CondensedBlack:require('../../assets/fonts/NotoSansCyrillic-CondensedBlack.ttf')});
  return loaded||!!error;
}
