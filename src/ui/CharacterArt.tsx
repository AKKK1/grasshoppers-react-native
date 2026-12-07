import React from 'react';
import {Image, View} from 'react-native';
import {images} from '../game/assets';
import {CharacterId} from '../game/catalog';

// These are the full-body, transparent hero illustrations. The original jump
// frames stay available until each matching pose set has been approved.
export const characterPortraits:Record<CharacterId,number>={
  david:images.hero_david_v2,
  gogo:images.hero_gogo_v2,
  khvicha:images.hero_khvicha_jump_v1,
  firefighter:images.hero_firefighter_jump_v1,
  tennis:images.hero_tennis_jump_v1,
  santa:images.hero_santa_jump_v1,
  dancer:images.hero_dancer_jump_v1,
  musician:images.hero_musician_jump_v1,
  painter:images.hero_painter_jump_v1,
  pilot:images.hero_pilot_jump_v1,
  shadow_hacker:images.hero_shadow_hacker_jump_v1,
  doctor:images.hero_doctor_jump_v1,
  explorer:images.hero_explorer_jump_v1,
  champion:images.hero_champion_jump_v1,
  warden:images.hero_warden_v2,
  cartographer:images.hero_cartographer_v2,
  botanist:images.hero_botanist_v2,
  engineer:images.hero_engineer_v2,
  courier:images.hero_courier_v2,
};

export const characterJumpAtlases:Partial<Record<CharacterId,number>>={
  khvicha:images.hero_khvicha_jump_v1,
  firefighter:images.hero_firefighter_jump_v1,
  tennis:images.hero_tennis_jump_v1,
  santa:images.hero_santa_jump_v1,
  dancer:images.hero_dancer_jump_v1,
  musician:images.hero_musician_jump_v1,
  painter:images.hero_painter_jump_v1,
  pilot:images.hero_pilot_jump_v1,
  shadow_hacker:images.hero_shadow_hacker_jump_v1,
  doctor:images.hero_doctor_jump_v1,
  explorer:images.hero_explorer_jump_v1,
  champion:images.hero_champion_jump_v1,
};

export function CharacterPortrait({id,width,height}:{id:CharacterId;width:number;height:number}){
  const atlas=characterJumpAtlases[id];
  return <View style={{width,height,overflow:'hidden'}}>
    <Image source={atlas??characterPortraits[id]} resizeMode={atlas?'stretch':'contain'}
      style={{position:'absolute',width:atlas?width*2:width,height:atlas?height*2:height}}/>
  </View>;
}

export function CharacterAvatar({id,size}:{id:CharacterId;size:number}){
  const atlas=characterJumpAtlases[id];
  return <View style={{width:size,height:size,overflow:'hidden'}}>
    <Image source={atlas??characterPortraits[id]} resizeMode="stretch"
      style={{position:'absolute',width:size*(atlas?3.4:2),height:size*(atlas?3.4:2),
        left:-size*(atlas?.44:.5),top:-size*(atlas?.05:.12)}}/>
  </View>;
}
