import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useContext, useEffect, useMemo, useReducer} from 'react';
import {Bonus, CharacterId, ClassicDifficulty, GameMode, PropId, bombProps, flagProps, characters, islands, rewardMultiplier} from './catalog';
import {Match, createMatch, reveal, toggleFlag, activatePower, advanceBot} from './engine';

export type Profile = {
  playerCode:string; coins:number; gems:number; xp:number; level:number; completedStages:number;islandProgress:number[];
  wins:number; losses:number; fastestWin:number|null; selectedSkin:CharacterId;
  ownedSkins:CharacterId[]; ownedBoards:number[]; selectedBoard:number;
  ownedBombs:PropId[]; ownedFlags:PropId[]; selectedBomb:PropId; selectedFlag:PropId;
  lastDaily:string|null; dailyIndex:number; lastMystery:string|null; battlePass:boolean;
  claimedFreeTiers:number[];claimedPremiumTiers:number[];
};
type State = {ready:boolean; profile:Profile; match:Match|null; message:string|null};
const initialProfile:Profile = {
  playerCode:'',coins:66600,gems:4570,xp:2000,level:11,completedStages:0,
  islandProgress:Array(10).fill(0),wins:0,losses:0,
  fastestWin:null,selectedSkin:'david',ownedSkins:['david','gogo'],ownedBoards:[0],
  selectedBoard:0,lastDaily:null,dailyIndex:-1,lastMystery:null,battlePass:false,
  claimedFreeTiers:[],claimedPremiumTiers:[],
  ownedBombs:['obsidian'],ownedFlags:['obsidian'],selectedBomb:'obsidian',selectedFlag:'obsidian',
};
const initialState:State={ready:false,profile:initialProfile,match:null,message:null};
type Action =
  | {type:'boot';profile:Profile;match:Match|null}
  | {type:'start';mode:GameMode;island:number;stage:number;difficulty:ClassicDifficulty;bonuses:Bonus[]}
  | {type:'reveal';x:number;y:number}
  | {type:'flag';x:number;y:number}
  | {type:'power';power:Bonus}
  | {type:'tick'} | {type:'exit'} | {type:'clearMessage'}
  | {type:'equipSkin';id:CharacterId} | {type:'buySkin';id:CharacterId}
  | {type:'buyBoard';island:number} | {type:'equipBoard';island:number}
  | {type:'buyProp';kind:'bomb'|'flag';id:PropId}
  | {type:'equipProp';kind:'bomb'|'flag';id:PropId}
  | {type:'daily'} | {type:'mystery'} | {type:'battlePass'}
  | {type:'claimPass';tier:number;lane:'free'|'premium'};

const today=()=>new Date().toLocaleDateString('en-CA');
function settle(state:State,match:Match):State {
  if(!match.ended||match.awarded) return {...state,match};
  const p=state.profile;
  const baseCoins=match.victory?50:15, baseXp=match.victory?120:40;
  const multiplier=rewardMultiplier(match.bonuses.length);
  const coins=Math.floor(baseCoins*multiplier),earnedXp=Math.floor(baseXp*multiplier);
  const xp=p.xp+earnedXp,level=Math.max(p.level,Math.floor(xp/200)+1);
  const levelGain=level-p.level;
  const islandProgress=[...p.islandProgress];
  if(match.victory&&match.mode==='journey'&&match.stage===(islandProgress[match.island]??0)+1)
    islandProgress[match.island]=match.stage;
  const completedStages=islandProgress.reduce((total,n)=>total+n,0);
  const ownedBoards=islandProgress[match.island]===30&&
    (p.islandProgress[match.island]??0)<30?
    Array.from(new Set([...p.ownedBoards,match.island])):p.ownedBoards;
  const profile:Profile={...p,coins:p.coins+coins+levelGain*100,gems:p.gems+levelGain*5,
    xp,level,completedStages,islandProgress,ownedBoards,wins:p.wins+(match.victory?1:0),
    losses:p.losses+(match.victory?0:1),
    fastestWin:match.victory?Math.min(p.fastestWin??Infinity,match.time):p.fastestWin};
  return {...state,profile,match:{...match,awarded:true},
    message:match.victory?`Victory! +${coins} gold · +${earnedXp} XP`:`Game over · +${coins} gold · +${earnedXp} XP`};
}

function reducer(state:State,action:Action):State {
  const p=state.profile;
  switch(action.type) {
    case 'boot': return {...state,ready:true,profile:action.profile,match:action.match};
    case 'start': return {...state,match:createMatch(action.mode,p.selectedSkin,action.island,
      action.stage,action.difficulty,action.bonuses),message:null};
    case 'reveal': return state.match?settle(state,reveal(state.match,action.x,action.y)):state;
    case 'flag': return state.match?{...state,match:toggleFlag(state.match,action.x,action.y)}:state;
    case 'power': return state.match?settle(state,activatePower(state.match,action.power)):state;
    case 'tick': return state.match?.initialized&&!state.match.ended?
      settle(state,advanceBot({...state.match,time:state.match.time+1})):state;
    case 'exit': return {...state,match:null};
    case 'clearMessage': return {...state,message:null};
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
    case 'battlePass': return p.battlePass?state:p.gems<900?{...state,message:'Need 900 diamonds'}:
      {...state,profile:{...p,gems:p.gems-900,battlePass:true},message:'Battle Pass activated'};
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
  useEffect(()=>{(async()=>{
    try {const raw=await AsyncStorage.getItem(KEY);const saved=raw?JSON.parse(raw):null;
      dispatch({type:'boot',profile:{...initialProfile,...saved?.profile,
        islandProgress:saved?.profile?.islandProgress??[
          ...Array(10).fill(0)].map((_,i)=>Math.max(0,Math.min(30,(saved?.profile?.completedStages??0)-i*30))),
        playerCode:saved?.profile?.playerCode??`GH-${Math.floor(100000+Math.random()*900000)}`},match:saved?.match??null});}
    catch {dispatch({type:'boot',profile:{...initialProfile,
      playerCode:`GH-${Math.floor(100000+Math.random()*900000)}`},match:null});}
  })();},[]);
  useEffect(()=>{if(state.ready) AsyncStorage.setItem(KEY,JSON.stringify({profile:state.profile,match:state.match}));},
    [state.ready,state.profile,state.match]);
  const matchId=state.match?.id,matchEnded=state.match?.ended;
  useEffect(()=>{if(!matchId||matchEnded) return;
    const timer=setInterval(()=>dispatch({type:'tick'}),1000);return()=>clearInterval(timer);},
    [matchId,matchEnded]);
  const value=useMemo(()=>({state,dispatch}),[state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
export function useGame() {const value=useContext(GameContext);if(!value)throw Error('GameProvider missing');return value;}
