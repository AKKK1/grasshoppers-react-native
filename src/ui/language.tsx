import React, {createContext, useContext} from 'react';
import {StyleSheet, Text as NativeText, TextProps} from 'react-native';
import {translate} from './translations';
import {gameFonts} from './fonts';

export type GameLanguage='en'|'ka'|'ru';
export const LanguageContext=createContext<GameLanguage>('en');
export const useGameLanguage=()=>useContext(LanguageContext);

function localizedChildren(children:React.ReactNode,language:GameLanguage):React.ReactNode{
  if(language==='en')return children;
  if(typeof children==='string')return translate(children,language);
  if(Array.isArray(children)&&children.every(child=>
    typeof child==='string'||typeof child==='number'))
    return translate(children.join(''),language);
  return children;
}

export const Text=React.memo(function LocalizedText({children,style,...props}:TextProps){
  const language=useGameLanguage();
  const flattened=StyleSheet.flatten(style);
  const emphasis=flattened?.fontFamily===gameFonts.display||
    flattened?.fontFamily===gameFonts.bold||
    flattened?.fontWeight==='900'||flattened?.fontWeight==='800';
  const localizedFont=language==='ka'?
    emphasis?gameFonts.georgianDisplay:gameFonts.georgianBody:
    emphasis?gameFonts.russianDisplay:gameFonts.russianBody;
  return <NativeText {...props} style={language==='en'?style:
    [style,{fontFamily:localizedFont,fontWeight:'normal'}]}>
    {localizedChildren(children,language)}
  </NativeText>;
});
