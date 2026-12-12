import {useEffect, useState} from 'react';
import {Platform} from 'react-native';
import defaults from '../../server/content.json';

export type StoreOffer={id:string;section:'Gold'|'Currency'|'Memberships';
  title:string;description:string;priceLabel:string;
  asset:'coin'|'diamond'|'pass'|'bundle';imageUrl:string;productId:string};
export type StoreContent={version:number;characterNames:Record<string,string>;
  shareReward:{title:string;description:string;
  characterId:string;imageUrl:string;facebookShareUrl:string;enabled:boolean};offers:StoreOffer[]};
export const defaultStoreContent=defaults as StoreContent;

export function useStoreContent(){
  const [content,setContent]=useState<StoreContent>(defaultStoreContent);
  useEffect(()=>{
    const configured=process.env.EXPO_PUBLIC_CONTENT_API_URL||process.env.EXPO_PUBLIC_RANK_API_URL;
    if(!configured)return;
    const base=Platform.OS==='android'?configured.replace('127.0.0.1','10.0.2.2'):
      configured;
    const controller=new AbortController();
    fetch(`${base.replace(/\/$/,'')}/api/content`,{signal:controller.signal})
      .then(response=>response.ok?response.json():null)
      .then(value=>{if(value?.version===1&&Array.isArray(value.offers)&&value.shareReward)
        setContent({...value,characterNames:{...defaultStoreContent.characterNames,
          ...value.characterNames}} as StoreContent)})
      .catch(()=>{});
    return()=>controller.abort();
  },[]);
  return content;
}
