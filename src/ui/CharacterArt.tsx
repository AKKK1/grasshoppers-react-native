import React from 'react';
import {Image, View} from 'react-native';
import {images} from '../game/assets';
import {CharacterId} from '../game/catalog';

// These are the full-body, transparent hero illustrations. The original jump
// frames stay available until each matching pose set has been approved.
export const characterPortraits:Record<CharacterId,number>={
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
  david_builder:images.hero_david_builder_v1,
  shota_rustaveli:images.hero_shota_rustaveli_v1,
  vazha_pshavela:images.hero_vazha_pshavela_v1,
  tide_listener:images.hero_tide_listener_v1,
  ash_forger:images.hero_ash_forger_v1,
  frost_keeper:images.hero_frost_keeper_v1,
  storm_sailor:images.hero_storm_sailor_v1,
  moon_scribe:images.hero_moon_scribe_v1,
  sunbeam_tailor:images.hero_sunbeam_tailor_v1,
  lantern_keeper:images.hero_lantern_keeper_v1,
  dune_navigator:images.hero_dune_navigator_v1,
  crystal_diver:images.hero_crystal_diver_v1,
  rain_alchemist:images.hero_rain_alchemist_v1,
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
const tallPortraits=new Set<CharacterId>(['warden','cartographer',
  'botanist','engineer','courier','david_builder','shota_rustaveli','vazha_pshavela']);
const originalPortraits=new Set<CharacterId>(['tide_listener','ash_forger','frost_keeper',
  'storm_sailor','moon_scribe','sunbeam_tailor','lantern_keeper','dune_navigator',
  'crystal_diver','rain_alchemist']);
const wideAtlases=new Set<CharacterId>(['khvicha','dancer']);
const aspectFor=(id:CharacterId)=>originalPortraits.has(id)?434/724:tallPortraits.has(id)?1122/1402:
  wideAtlases.has(id)?1.5:1;

export function CharacterPortrait({id,width,height}:{id:CharacterId;width:number;height:number}){
  const atlas=characterJumpAtlases[id];
  const source=atlas??characterPortraits[id];
  const aspect=aspectFor(id);
  const frameWidth=Math.min(width,height*aspect),frameHeight=frameWidth/aspect;
  return <View style={{width,height,overflow:'hidden'}}>
    <View style={{position:'absolute',left:(width-frameWidth)/2,top:(height-frameHeight)/2,
      width:frameWidth,height:frameHeight,overflow:'hidden'}}>
      <Image source={source} resizeMode="stretch" style={{position:'absolute',
        width:frameWidth*(atlas?2:1),height:frameHeight*(atlas?2:1)}}/>
    </View>
  </View>;
}

export function CharacterAvatar({id,size}:{id:CharacterId;size:number}){
  const atlas=characterJumpAtlases[id];
  const imageHeight=size*(atlas?3.4:2),imageWidth=imageHeight*aspectFor(id);
  return <View style={{width:size,height:size,overflow:'hidden'}}>
    <Image source={atlas??characterPortraits[id]} resizeMode="stretch"
      style={{position:'absolute',width:imageWidth,height:imageHeight,
        left:size*.5-imageWidth*(atlas?.25:.5),top:-size*.1}}/>
  </View>;
}
