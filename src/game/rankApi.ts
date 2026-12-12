import {Platform} from 'react-native';

export type RankEntry={playerId:string;name:string;skin:string;rating:number;
  wins:number;losses:number;region:string;rank:number};
export type LeaderboardScope='global'|'local'|'friends';

const configuredBase=process.env.EXPO_PUBLIC_RANK_API_URL;
const base=Platform.OS==='android'&&configuredBase?.includes('127.0.0.1')?
  configuredBase.replace('127.0.0.1','10.0.2.2'):configuredBase;
const token=process.env.EXPO_PUBLIC_RANK_API_TOKEN;
// The bundled development token is temporary. Production writes require account auth.
export const rankApiConfigured=Boolean(__DEV__&&base&&token);
export async function pingRankApi():Promise<boolean>{
  if(!rankApiConfigured)return false;
  try{await request('/api/health');return true}catch{return false}
}

async function request(path:string,options?:RequestInit){
  if(!rankApiConfigured)throw Error('Leaderboard API is not configured');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),6000);
  try{
    const response=await fetch(`${base}${path}`,{...options,signal:controller.signal,
      headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,...options?.headers}});
    if(!response.ok)throw Error(`Leaderboard API ${response.status}`);
    return response.json();
  }finally{clearTimeout(timer)}
}
export async function fetchLeaderboard(scope:LeaderboardScope,playerId:string,region='GE'):
  Promise<RankEntry[]>{
  const query=new URLSearchParams({scope,region,playerId});
  const data=await request(`/api/leaderboard?${query}`);
  return Array.isArray(data.entries)?data.entries:[];
}
export async function submitRankedResult(input:{playerId:string;matchId:number;won:boolean;
  opponentRating:number;clearPercent:number;name:string;skin:string;region:string}):
  Promise<{rating:number;delta:number;duplicate:boolean}>{
  return request('/api/ranked/result',{method:'POST',body:JSON.stringify(input)});
}
export type FriendsState={incoming:string[];outgoing:string[];friends:string[]};
export async function fetchFriendState(playerId:string):Promise<FriendsState>{
  return request(`/api/friends?playerId=${encodeURIComponent(playerId)}`);
}
export async function sendFriendRequest(from:string,to:string){
  return request('/api/friends/request',{method:'POST',body:JSON.stringify({from,to})});
}
export async function acceptFriendRequest(playerId:string,from:string){
  return request('/api/friends/accept',{method:'POST',body:JSON.stringify({playerId,from})});
}

