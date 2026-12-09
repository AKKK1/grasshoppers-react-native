import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useContext, useEffect, useMemo, useReducer, useRef} from 'react';
import {Bonus, CharacterId, ClassicDifficulty, GameMode, PropId, bombProps, flagProps, characters, islands, rewardMultiplier} from './catalog';
import {Match, createMatch, reveal, toggleFlag, activatePower, advanceBot} from './engine';
import {rankedEloDelta} from './rating';
import {MissionId, missions, missionProgress} from './missions';
import {rankApiConfigured, submitRankedResult} from './rankApi';

export type Profile = {
  playerCode:string; coins:number; gems:number; xp:number; level:number; completedStages:number;islandProgress:number[];
  stageStars:number[][];
  wins:number; losses:number; fastestWin:number|null; selectedSkin:CharacterId;
  rankedRating:number; rankedWins:number; rankedLosses:number;
  rankedHistory:{won:boolean;delta:number;rating:number;opponent:string;matchId?:number}[];
  pendingRankedResults:{playerId:string;matchId:number;won:boolean;opponentRating:number;
    name:string;skin:string;region:string}[];
  region:string;
  friends:{code:string;alias:string}[];
  pendingFriendRequests:string[];
  claimedMissions:MissionId[];
  musicEnabled:boolean; soundEffectsEnabled:boolean; hapticsEnabled:boolean;
  ownedSkins:CharacterId[]; ownedBoards:number[]; selectedBoard:number;
  ownedBombs:PropId[]; ownedFlags:PropId[]; selectedBomb:PropId; selectedFlag:PropId;
  lastDaily:string|null; dailyIndex:number; lastMystery:string|null; battlePass:boolean;
  claimedFreeTiers:number[];claimedPremiumTiers:number[];
};
type State = {ready:boolean; profile:Profile; match:Match|null; message:string|null};
const initialProfile:Profile = {
  playerCode:'',coins:66600,gems:4570,xp:2000,level:11,completedStages:0,
  islandProgress:Array(10).fill(0),wins:0,losses:0,
  stageStars:Array.from({length:10},()=>Array(30).fill(0)),
  rankedRating:1000,rankedWins:0,rankedLosses:0,rankedHistory:[],friends:[],
  pendingFriendRequests:[],pendingRankedResults:[],region:'GE',
  claimedMissions:[],
  musicEnabled:true,soundEffectsEnabled:true,hapticsEnabled:true,
  fastestWin:null,selectedSkin:'david',ownedSkins:['david','gogo'],ownedBoards:[0],
  selectedBoard:0,lastDaily:null,dailyIndex:-1,lastMystery:null,battlePass:false,
  claimedFreeTiers:[],claimedPremiumTiers:[],
  ownedBombs:['meadow','obsidian'],ownedFlags:['meadow','obsidian'],
  selectedBomb:'meadow',selectedFlag:'meadow',
};
const initialState:State={ready:false,profile:initialProfile,match:null,message:null};
type Action =
  | {type:'boot';profile:Profile;match:Match|null}
  | {type:'start';mode:GameMode;island:number;stage:number;difficulty:ClassicDifficulty;bonuses:Bonus[]}
  | {type:'reveal';x:number;y:number}
  | {type:'flag';x:number;y:number}
  | {type:'power';power:Bonus}
  | {type:'pause';paused:boolean}
  | {type:'adRevive'} | {type:'declineRevive'}
  | {type:'goldRevive'} | {type:'classicAdRevive'} | {type:'declineClassicRevive'}
  | {type:'retry'}
  | {type:'rankSync';matchId:number;rating:number;delta:number}
  | {type:'tick'} | {type:'exit'} | {type:'surrender'} | {type:'clearMessage'}
  | {type:'equipSkin';id:CharacterId} | {type:'buySkin';id:CharacterId}
  | {type:'buyBoard';island:number} | {type:'equipBoard';island:number}
  | {type:'buyProp';kind:'bomb'|'flag';id:PropId}
  | {type:'equipProp';kind:'bomb'|'flag';id:PropId}
  | {type:'daily'} | {type:'mystery'} | {type:'battlePass'}
  | {type:'claimPass';tier:number;lane:'free'|'premium'}
  | {type:'toggleSetting';key:'musicEnabled'|'soundEffectsEnabled'|'hapticsEnabled'}
  | {type:'addFriend';code:string} | {type:'removeFriend';code:string}
  | {type:'prepareFriendRequest';code:string} | {type:'cancelFriendRequest';code:string}
  | {type:'claimMission';id:MissionId};

const today=()=>new Date().toLocaleDateString('en-CA');
function settle(state:State,match:Match):State {
  if(!match.ended||match.awarded) return {...state,match};
  if(match.mode==='ranked'&&!match.victory&&(match.attemptsLeft??1)<=0&&
    !match.adOfferResolved&&!(match.rewardedRevivesUsed??0))return {...state,match};
  if(match.mode==='classic'&&!match.victory&&!match.adOfferResolved&&
    !(match.classicRevivesUsed??0))return {...state,match};
  const p=state.profile;
  const baseCoins=match.victory?50:15, baseXp=match.victory?120:40;
  const multiplier=rewardMultiplier(match.bonuses.length);
  const coins=Math.floor(baseCoins*multiplier),earnedXp=Math.floor(baseXp*multiplier);
  const xp=p.xp+earnedXp,level=Math.max(p.level,Math.floor(xp/200)+1);
  const levelGain=level-p.level;
  const islandProgress=[...p.islandProgress];
  const stageStars=p.stageStars.map(row=>[...row]);
  if(match.victory&&match.mode==='journey'&&match.stage===(islandProgress[match.island]??0)+1)
    islandProgress[match.island]=match.stage;
  if(match.victory&&match.mode==='journey')
    stageStars[match.island][match.stage-1]=Math.max(
      stageStars[match.island][match.stage-1]??0,Math.max(1,3-match.used.length));
  const completedStages=islandProgress.reduce((total,n)=>total+n,0);
  const ownedBoards=islandProgress[match.island]===30&&
    (p.islandProgress[match.island]??0)<30?
    Array.from(new Set([...p.ownedBoards,match.island])):p.ownedBoards;
  const isRanked=match.mode==='ranked';
  const nextRating=isRanked?Math.max(0,p.rankedRating+
    rankedEloDelta(p.rankedRating,match.botRating??1000,match.victory)):p.rankedRating;
  const ratingDelta=nextRating-p.rankedRating;
  const profile:Profile={...p,coins:p.coins+coins+levelGain*100,gems:p.gems+levelGain*5,
    xp,level,completedStages,islandProgress,stageStars,ownedBoards,wins:p.wins+(match.victory?1:0),
    losses:p.losses+(match.victory?0:1),
    rankedRating:nextRating,
    pendingRankedResults:isRanked?[...p.pendingRankedResults,{
      playerId:p.playerCode,matchId:match.id,won:match.victory,
      opponentRating:match.botRating??1000,name:p.playerCode,skin:p.selectedSkin,
      region:p.region}]:p.pendingRankedResults,
    rankedHistory:isRanked?[{won:match.victory,delta:ratingDelta,rating:nextRating,matchId:match.id,
      opponent:match.botName??'Practice rival'},...p.rankedHistory].slice(0,10):p.rankedHistory,
    rankedWins:p.rankedWins+(match.mode==='ranked'&&match.victory?1:0),
    rankedLosses:p.rankedLosses+(match.mode==='ranked'&&!match.victory?1:0),
    fastestWin:match.victory?Math.min(p.fastestWin??Infinity,match.time):p.fastestWin};
  return {...state,profile,match:{...match,awarded:true,
    ratingDelta:isRanked?ratingDelta:undefined,
    ratingBefore:isRanked?p.rankedRating:undefined,
    ratingAfter:isRanked?nextRating:undefined},
    message:`${match.victory?'Victory!':'Defeat'} +${coins} gold · +${earnedXp} XP${
      isRanked?` · ${ratingDelta>=0?'+':''}${ratingDelta} RP`:''}`};
}

function reducer(state:State,action:Action):State {
  const p=state.profile;
  switch(action.type) {
    case 'boot': return {...state,ready:true,profile:action.profile,match:action.match};
    case 'start': return {...state,match:createMatch(action.mode,p.selectedSkin,action.island,
      action.stage,action.difficulty,action.mode==='ranked'?[]:action.bonuses),message:null};
    case 'retry': return state.match?.ended&&state.match.awarded?
      {...state,match:createMatch(state.match.mode,p.selectedSkin,state.match.island,
        state.match.stage,state.match.difficulty,state.match.bonuses),message:null}:state;
    case 'reveal': return state.match?settle(state,reveal(state.match,action.x,action.y)):state;
    case 'flag': return state.match?{...state,match:toggleFlag(state.match,action.x,action.y)}:state;
    case 'power': return state.match?settle(state,activatePower(state.match,action.power)):state;
    case 'pause': return state.match&&!state.match.ended&&
      state.match.mode!=='ranked'&&state.match.mode!=='2v2'&&
      Boolean(state.match.paused)!==action.paused?
      {...state,match:{...state.match,paused:action.paused}}:state;
    case 'tick': return state.match?.initialized&&!state.match.ended&&!state.match.paused?
      settle(state,advanceBot({...state.match,time:state.match.time+1,
        stunSeconds:Math.max(0,(state.match.stunSeconds??0)-1)})):state;
    case 'exit': return state.match?.ended&&!state.match.awarded?
      {...settle(state,{...state.match,adOfferResolved:true}),match:null}:
      {...state,match:null};
    case 'surrender':return state.match?settle(state,{...state.match,
      ended:true,victory:false,stunSeconds:0,adOfferResolved:true}):state;
    case 'declineRevive':return state.match?settle(state,{...state.match,
      adOfferResolved:true}):state;
    case 'declineClassicRevive':return state.match?.mode==='classic'?
      settle(state,{...state.match,adOfferResolved:true}):state;
    case 'goldRevive':return state.match?.mode==='classic'&&state.match.ended&&
      !state.match.awarded&&!state.match.victory&&!(state.match.classicRevivesUsed??0)?
      p.coins>=200?{...state,profile:{...p,coins:p.coins-200},
        match:{...state.match,ended:false,lives:1,classicRevivesUsed:1,
          adOfferResolved:true},message:'Revived for 200 gold'}:
        {...state,message:'Need 200 gold to revive'}:state;
    case 'classicAdRevive':return state.match?.mode==='classic'&&state.match.ended&&
      !state.match.awarded&&!state.match.victory&&!(state.match.classicRevivesUsed??0)?
      {...state,match:{...state.match,ended:false,lives:1,classicRevivesUsed:1,
        adOfferResolved:true},message:'Revived by reward ad'}:state;
    case 'rankSync':return {...state,profile:{...p,rankedRating:action.rating,
      pendingRankedResults:p.pendingRankedResults.filter(r=>r.matchId!==action.matchId),
      rankedHistory:p.rankedHistory.map(h=>h.matchId===action.matchId?
        {...h,delta:action.delta,rating:action.rating}:h)},
      match:state.match?.id===action.matchId?{...state.match,
        ratingBefore:action.rating-action.delta,ratingAfter:action.rating,
        ratingDelta:action.delta}:state.match};
    case 'adRevive':return state.match?.mode==='ranked'&&state.match.ended&&
      !state.match.awarded&&(state.match.attemptsLeft??1)<=0&&
      !(state.match.rewardedRevivesUsed??0)?
      {...state,match:{...state.match,ended:false,victory:false,lives:1,
        attemptsLeft:1,stunSeconds:0,rewardedRevivesUsed:1,adOfferResolved:true}}:state;
    case 'clearMessage': return {...state,message:null};
    case 'toggleSetting':return {...state,profile:{...p,[action.key]:!p[action.key]}};
    case 'addFriend': {
      const code=action.code.trim().toUpperCase();
      if(!/^GH-\d{6}$/.test(code))return {...state,message:'Use a player code like GH-123456'};
      if(code===p.playerCode)return {...state,message:'That is your own player code'};
      if(p.friends.some(friend=>friend.code===code))return {...state,message:'Friend already saved'};
      return {...state,profile:{...p,friends:[...p.friends,{code,alias:`Player ${code.slice(3)}`}]},
        message:'Friend code saved on this device'};
    }
    case 'removeFriend':return {...state,profile:{...p,
      friends:p.friends.filter(friend=>friend.code!==action.code)},message:'Friend removed'};
    case 'prepareFriendRequest': {
      const code=action.code.trim().toUpperCase();
      if(!/^GH-\d{6}$/.test(code))return {...state,message:'Use a player code like GH-123456'};
      if(code===p.playerCode)return {...state,message:'That is your own player code'};
      if(p.friends.some(friend=>friend.code===code))return {...state,message:'Already in your friends list'};
      if(p.pendingFriendRequests.includes(code))return {...state,message:'Invite already prepared'};
      return {...state,profile:{...p,pendingFriendRequests:[...p.pendingFriendRequests,code]},
        message:'Invite prepared locally. Share it to send it.'};
    }
    case 'cancelFriendRequest':return {...state,profile:{...p,
      pendingFriendRequests:p.pendingFriendRequests.filter(code=>code!==action.code)},
      message:'Invite removed'};
    case 'claimMission': {
      const mission=missions.find(item=>item.id===action.id);
      if(!mission||p.claimedMissions.includes(mission.id)||
        missionProgress(p,mission.id)<mission.target)return state;
      return {...state,profile:{...p,coins:p.coins+mission.reward,
        claimedMissions:[...p.claimedMissions,mission.id]},
        message:`Mission complete: +${mission.reward} gold`};
    }
    case 'equipSkin': return p.ownedSkins.includes(action.id)?
      {...state,profile:{...p,selectedSkin:action.id},message:'Character equipped'}:state;
    case 'buySkin': {
      const item=characters.find(c=>c.id===action.id);
      if(!item||p.ownedSkins.includes(action.id)) return state;
      const balance=item.currency==='coins'?p.coins:p.gems;
      if(balance<item.price) return {...state,message:`Need ${item.price-balance} more ${item.currency==='coins'?'gold':'diamonds'}`};
      return {...state,profile:{...p,[item.currency]:balance-item.price,
        ownedSkins:[...p.ownedSkins,action.id],selectedSkin:action.id},message:`${item.name} unlocked`};
    }
    case 'buyBoard': {
      if(action.island<0||action.island>=islands.length||p.ownedBoards.includes(action.island)) return state;
      if(p.coins<1000) return {...state,message:'Need 1,000 gold'};
      return {...state,profile:{...p,coins:p.coins-1000,
        ownedBoards:[...p.ownedBoards,action.island]},message:`${islands[action.island].name} board unlocked`};
    }
    case 'equipBoard': return p.ownedBoards.includes(action.island)?
      {...state,profile:{...p,selectedBoard:action.island},message:'Board equipped for Classic'}:state;
    case 'buyProp': {
      const item=(action.kind==='bomb'?bombProps:flagProps).find(a=>a.id===action.id);
      const field=action.kind==='bomb'?'ownedBombs':'ownedFlags';
      if(!item||p[field].includes(action.id)) return state;
      if(p.coins<item.price) return {...state,message:'Need 1,000 gold'};
      return {...state,profile:{...p,coins:p.coins-item.price,
        [field]:[...p[field],action.id]},message:`${item.name} ${action.kind} unlocked`};
    }
    case 'equipProp': {
      const field=action.kind==='bomb'?'ownedBombs':'ownedFlags';
      const selected=action.kind==='bomb'?'selectedBomb':'selectedFlag';
      return p[field].includes(action.id)?{...state,profile:{...p,[selected]:action.id},
        message:`${action.kind} equipped for Classic`}:state;
    }
    case 'daily': {
      if(p.lastDaily===today()) return {...state,message:'Daily reward is available tomorrow'};
      const dailyIndex=(p.dailyIndex+1)%7;
      const amount=[100,125,150,175,200,250,350][dailyIndex];
      return {...state,profile:{...p,coins:p.coins+amount,lastDaily:today(),dailyIndex},
        message:`Daily reward: +${amount} gold`};
    }
    case 'mystery': {
      if(p.lastMystery===today()) return {...state,message:'Mystery Box opens tomorrow'};
      const gems=Math.random()<.3?20:0,coins=gems?0:150;
      return {...state,profile:{...p,coins:p.coins+coins,gems:p.gems+gems,lastMystery:today()},
        message:`Mystery reward: +${gems||coins} ${gems?'diamonds':'gold'}`};
    }
    case 'battlePass': return {...state,message:'Store checkout is not configured yet'};
    case 'claimPass': {
      const {tier,lane}=action;
      if(tier<1||tier>20||tier>Math.floor(p.xp/200)||lane==='premium'&&!p.battlePass)return state;
      const field=lane==='free'?'claimedFreeTiers':'claimedPremiumTiers';
      if(p[field].includes(tier))return state;
      const reward=lane==='free'?100+(tier-1)*25:5+(tier-1)*2;
      return {...state,profile:{...p,[field]:[...p[field],tier],
        coins:p.coins+(lane==='free'?reward:0),gems:p.gems+(lane==='premium'?reward:0)},
        message:`Tier ${tier}: +${reward} ${lane==='free'?'gold':'diamonds'}`};
    }
  }
}

const GameContext=createContext<{state:State;dispatch:React.Dispatch<Action>}|null>(null);
const KEY='grasshoppers-rn-v1';
export function GameProvider({children}:{children:React.ReactNode}) {
  const [state,dispatch]=useReducer(reducer,initialState);
  const syncing=useRef(false);
  useEffect(()=>{(async()=>{
    try {const raw=await AsyncStorage.getItem(KEY);const saved=raw?JSON.parse(raw):null;
      dispatch({type:'boot',profile:{...initialProfile,...saved?.profile,
        friends:saved?.profile?.friends??[],
        pendingFriendRequests:saved?.profile?.pendingFriendRequests??[],
        claimedMissions:saved?.profile?.claimedMissions??[],
        rankedHistory:saved?.profile?.rankedHistory??[],
        pendingRankedResults:saved?.profile?.pendingRankedResults??[],
        region:saved?.profile?.region??'GE',
        ownedBombs:[...new Set<PropId>(['meadow',...(saved?.profile?.ownedBombs??initialProfile.ownedBombs)])],
        ownedFlags:[...new Set<PropId>(['meadow',...(saved?.profile?.ownedFlags??initialProfile.ownedFlags)])],
        selectedBomb:saved?.profile?.selectedBomb==='obsidian'?'meadow':
          saved?.profile?.selectedBomb??initialProfile.selectedBomb,
        selectedFlag:saved?.profile?.selectedFlag==='obsidian'?'meadow':
          saved?.profile?.selectedFlag??initialProfile.selectedFlag,
        stageStars:saved?.profile?.stageStars??initialProfile.stageStars,
        islandProgress:saved?.profile?.islandProgress??[
          ...Array(10).fill(0)].map((_,i)=>Math.max(0,Math.min(30,(saved?.profile?.completedStages??0)-i*30))),
        playerCode:saved?.profile?.playerCode??`GH-${Math.floor(100000+Math.random()*900000)}`},match:saved?.match??null});}
    catch {dispatch({type:'boot',profile:{...initialProfile,
      playerCode:`GH-${Math.floor(100000+Math.random()*900000)}`},match:null});}
  })();},[]);
  useEffect(()=>{if(state.ready) AsyncStorage.setItem(KEY,JSON.stringify({profile:state.profile,match:state.match}));},
    [state.ready,state.profile,state.match]);
  useEffect(()=>{
    if(!state.ready||!rankApiConfigured||!state.profile.pendingRankedResults.length)return;
    const sync=async()=>{
      if(syncing.current)return;
      const result=state.profile.pendingRankedResults[0];
      syncing.current=true;
      try{const saved=await submitRankedResult(result);
        dispatch({type:'rankSync',matchId:result.matchId,rating:saved.rating,delta:saved.delta});
      }catch{}finally{syncing.current=false}
    };
    void sync();const timer=setInterval(()=>void sync(),15000);
    return()=>clearInterval(timer);
  },[state.ready,state.profile.pendingRankedResults]);
  const matchId=state.match?.id,matchEnded=state.match?.ended;
  useEffect(()=>{if(!matchId||matchEnded) return;
    const timer=setInterval(()=>dispatch({type:'tick'}),1000);return()=>clearInterval(timer);},
    [matchId,matchEnded]);
  const value=useMemo(()=>({state,dispatch}),[state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
export function useGame() {const value=useContext(GameContext);if(!value)throw Error('GameProvider missing');return value;}
