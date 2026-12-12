import type {AudioPlayer} from 'expo-audio';

// Expo Audio players intentionally expose mutable playback properties.
export function configureAudio(player:AudioPlayer,volume:number,loop?:boolean){
  player.volume=Math.max(0,Math.min(1,volume));
  if(loop!==undefined)player.loop=loop;
}
