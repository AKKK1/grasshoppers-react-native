import {Platform} from 'react-native';
import {io, Socket} from 'socket.io-client';

export type DuoCell={x:number;y:number;status:'hidden'|'flagged'|'revealed';
  count:number;exploded:boolean;owner:'own'|'rival'|null};
export type DuoSnapshot={roomId:string;cols:number;rows:number;seconds:number;startsAt:number;
  cells:DuoCell[];scores:{own:number;rival:number};attempts:{own:number;rival:number};
  progress:{own:number;center:number;centerUnlocked:boolean;rivalUnlocked:boolean};
  players:{name:string;skin:string;team:'own'|'rival';code:string;rating:number}[];
  ended:boolean;winner:'own'|'rival'|null};

let socket:Socket|null=null;
let latest:DuoSnapshot|null=null;
export function duoAvailable(){return Boolean(__DEV__&&process.env.EXPO_PUBLIC_RANK_API_URL&&
  process.env.EXPO_PUBLIC_RANK_API_TOKEN)}
export function getDuoSocket(){
  if(!duoAvailable())return null;
  if(socket)return socket;
  const configured=process.env.EXPO_PUBLIC_RANK_API_URL!;
  const url=Platform.OS==='android'?configured.replace('127.0.0.1','10.0.2.2'):configured;
  socket=io(url,{autoConnect:false,transports:['websocket'],
    auth:{token:process.env.EXPO_PUBLIC_RANK_API_TOKEN}});
  socket.on('match:start',(value:DuoSnapshot)=>{latest=value});
  socket.on('match:state',(value:DuoSnapshot)=>{latest=value});
  return socket;
}
export const latestDuoSnapshot=()=>latest;
export function leaveDuo(){
  socket?.emit('queue:leave');socket?.emit('room:leave');socket?.disconnect();socket=null;latest=null;
}
