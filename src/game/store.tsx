import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useContext, useEffect, useMemo, useReducer, useRef, useState} from 'react';
import {Bonus, CharacterId, ClassicDifficulty, GameMode, PropId, baseVictoryCoins, bombProps, flagProps, characters, islands, rewardMultiplier} from './catalog';
import {Match, createMatch, reveal, toggleFlag, activatePower, advanceBot,completeIfCleared,cellScore,
  playerClearedPercent} from './engine';
import {rankedEloDelta,rankedClearMultiplier} from './rating';
import {DailyStats,MissionId,dailyMissions,emptyDailyStats,localDate,missionProgress} from './missions';
import {rankApiConfigured, submitRankedResult} from './rankApi';
import {passRequiredLevel,passTierCount,unlockedPassTiers} from './pass';
import {currentIslandIndex,islandOrderVersion,oldIslandIndex} from './islandOrder';
import {findPromoCode,testPromosEnabled} from './promos';
import {islandCollectibleRewards} from './islandRewards';
import {GameLanguage,LanguageContext} from '../ui/language';
import {auth,writeCloudProfile} from './firebaseAccount';
import {onAuthStateChanged} from 'firebase/auth';

export type Profile = {
  playerCode:string; displayName:string; nameChangesUsed:number;nameCards:number;
  language:GameLanguage;
  coins:number; gems:number; lastDailyGemsAt:number;
  xp:number; level:number; completedStages:number;islandProgress:number[];
  redeemedPromoCodes:string[];
  islandOrderVersion:number;
  stageStars:number[][];
  wins:number; losses:number; fastestWin:number|null; selectedSkin:CharacterId;
  monthlyWins:Record<string,number>;bestMonthlyWins:number;
  dailyLoginTotal:number;dailyLoginStreak:number;bestDailyLoginStreak:number;
  classicBestTimes:Record<ClassicDifficulty,number|null>;
  rankedRating:number; rankedWins:number; rankedLosses:number;
  rankedHistory:{won:boolean;delta:number;rating:number;opponent:string;matchId?:number}[];
  duoHistory:{roomId:string;won:boolean|null;ownScore:number;rivalScore:number;date:string}[];
  pendingRankedResults:{playerId:string;matchId:number;won:boolean;opponentRating:number;
    clearPercent:number;
    name:string;skin:string;region:string}[];
  region:string;
  friends:{code:string;alias:string}[];
  pendingFriendRequests:string[];
  claimedMissions:MissionId[];
  dailyStats:DailyStats;
  eventActive:boolean;eventWins:number;eventTrophies:number;
  tutorialSeen:boolean;
  musicEnabled:boolean; soundEffectsEnabled:boolean; hapticsEnabled:boolean;
  showPlayerCharacter:boolean;showRivalCharacter:boolean;
  musicVolume:number;effectsVolume:number;vfxLevel:number;musicTheme:1|2;
  ownedSkins:CharacterId[]; ownedBoards:number[]; selectedBoard:number;
  ownedBombs:PropId[]; ownedFlags:PropId[]; selectedBomb:PropId; selectedFlag:PropId;
  lastDaily:string|null; dailyIndex:number; lastMystery:string|null; battlePass:boolean;
  claimedFreeTiers:number[];claimedPremiumTiers:number[];passScheduleVersion:number;
};
type State = {ready:boolean; profile:Profile; match:Match|null; message:string|null};
const initialProfile:Profile = {
  playerCode:'',displayName:'Explorer',nameChangesUsed:0,nameCards:0,
  language:'en',
  coins:500,gems:10,lastDailyGemsAt:0,xp:0,level:1,completedStages:0,
  redeemedPromoCodes:[],
  islandOrderVersion,
  islandProgress:Array(islands.length).fill(0),wins:0,losses:0,
  monthlyWins:{},bestMonthlyWins:0,dailyLoginTotal:0,dailyLoginStreak:0,
  bestDailyLoginStreak:0,
  stageStars:Array.from({length:islands.length},()=>Array(30).fill(0)),
  rankedRating:1000,rankedWins:0,rankedLosses:0,rankedHistory:[],duoHistory:[],friends:[],
  pendingFriendRequests:[],pendingRankedResults:[],region:'GE',
  claimedMissions:[],dailyStats:emptyDailyStats(),
  eventActive:false,eventWins:0,eventTrophies:0,
  tutorialSeen:false,
  musicEnabled:true,soundEffectsEnabled:true,hapticsEnabled:true,
  showPlayerCharacter:true,showRivalCharacter:true,
  musicVolume:0.35,effectsVolume:0.4,vfxLevel:0.65,musicTheme:1,
  fastestWin:null,selectedSkin:'firefighter',ownedSkins:['firefighter'],ownedBoards:[0],
  classicBestTimes:{easy:null,medium:null,hard:null},
  selectedBoard:0,lastDaily:null,dailyIndex:-1,lastMystery:null,battlePass:false,
  claimedFreeTiers:[],claimedPremiumTiers:[],passScheduleVersion:2,
  ownedBombs:['meadow','obsidian'],ownedFlags:['meadow','obsidian'],
  selectedBomb:'meadow',selectedFlag:'meadow',
};
const initialState:State={ready:false,profile:initialProfile,match:null,message:null};
type Action =
  | {type:'boot';profile:Profile;match:Match|null}
  | {type:'restoreCloud';profile:Profile}
  | {type:'start';mode:GameMode;island:number;stage:number;difficulty:ClassicDifficulty;bonuses:Bonus[]}
  | {type:'reveal';x:number;y:number}
  | {type:'flag';x:number;y:number}
  | {type:'power';power:Bonus}
  | {type:'pause';paused:boolean}
  | {type:'adRevive'} | {type:'declineRevive'}
  | {type:'goldRevive'} | {type:'classicAdRevive'} | {type:'declineClassicRevive'}
  | {type:'doubleOfflineCoins'}
  | {type:'claimDailyAdGems'}
  | {type:'setDisplayName';name:string} | {type:'buyNameCard'}
  | {type:'redeemPromo';code:string}
  | {type:'setLanguage';language:GameLanguage}
  | {type:'retry'}
  | {type:'rankSync';matchId:number;rating:number;delta:number}
  | {type:'tick'} | {type:'exit'} | {type:'surrender'} | {type:'clearMessage'}
  | {type:'equipSkin';id:CharacterId} | {type:'buySkin';id:CharacterId}
  | {type:'buyBoard';island:number} | {type:'equipBoard';island:number}
  | {type:'buyProp';kind:'bomb'|'flag';id:PropId}
  | {type:'equipProp';kind:'bomb'|'flag';id:PropId}
  | {type:'daily'} | {type:'mystery'} | {type:'battlePass'}
  | {type:'claimPass';tier:number;lane:'free'|'premium'}
  | {type:'toggleSetting';key:'musicEnabled'|'soundEffectsEnabled'|'hapticsEnabled'|
    'showPlayerCharacter'|'showRivalCharacter'}
  | {type:'setLevel';key:'musicVolume'|'effectsVolume'|'vfxLevel';value:number}
  | {type:'setMusicTheme';value:1|2}
  | {type:'addFriend';code:string} | {type:'removeFriend';code:string}
  | {type:'prepareFriendRequest';code:string} | {type:'cancelFriendRequest';code:string}
  | {type:'claimMission';id:MissionId}
  | {type:'eventEnter'} | {type:'eventRound'}
  | {type:'completeTutorial'}
  | {type:'recordDuo';roomId:string;won:boolean|null;ownScore:number;rivalScore:number};

const today=localDate;
function settle(state:State,match:Match):State {
  if(!match.ended||match.awarded) return {...state,match};
  if(match.mode==='ranked'&&!match.victory&&(match.attemptsLeft??1)<=0&&
    !match.adOfferResolved&&!(match.rewardedRevivesUsed??0))return {...state,match};
  if(match.mode==='classic'&&!match.victory&&!match.adOfferResolved&&
    !(match.classicRevivesUsed??0))return {...state,match};
  const p=state.profile;
  const classicBestTimes={...p.classicBestTimes};
  if(match.mode==='classic'&&match.victory)
    classicBestTimes[match.difficulty]=Math.min(
      classicBestTimes[match.difficulty]??Infinity,Math.max(1,match.time));
  const baseCoins=match.victory?baseVictoryCoins:15, baseXp=match.victory?120:40;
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
  const islandCompletedNow=match.mode==='journey'&&match.victory&&
    islandProgress[match.island]===30&&(p.islandProgress[match.island]??0)<30;
  const islandReward=islandCompletedNow?islandCollectibleRewards[match.island]:undefined;
  const duplicateBoardGold=islandCompletedNow&&p.ownedBoards.includes(match.island)?1000:0;
  const ownedBoards=islandCompletedNow?
    Array.from(new Set([...p.ownedBoards,match.island])):p.ownedBoards;
  const ownedBombs=islandReward?.bomb?
    Array.from(new Set([...p.ownedBombs,islandReward.bomb])):p.ownedBombs;
  const ownedFlags=islandReward?.flag?
    Array.from(new Set([...p.ownedFlags,islandReward.flag])):p.ownedFlags;
  const isRanked=match.mode==='ranked';
  const boardClearedPct=isRanked?playerClearedPercent(match):0;
  const ratingMultiplier=isRanked&&match.victory?
    rankedClearMultiplier(boardClearedPct):1;
  const eventFinished=match.mode==='event'&&match.victory&&p.eventWins===9;
  const eventBoard=1;
  const eventBonus=eventFinished&&p.ownedBoards.includes(eventBoard)?4000:0;
  const daily=p.dailyStats.date===today()?p.dailyStats:emptyDailyStats();
  const month=today().slice(0,7);
  const monthlyWins={...p.monthlyWins,
    [month]:(p.monthlyWins[month]??0)+(match.victory?1:0)};
  const nextRating=isRanked?Math.max(0,p.rankedRating+
    rankedEloDelta(p.rankedRating,match.botRating??1000,match.victory)*
    ratingMultiplier):p.rankedRating;
  const ratingDelta=nextRating-p.rankedRating;
  const profile:Profile={...p,classicBestTimes,monthlyWins,
    bestMonthlyWins:Math.max(p.bestMonthlyWins,monthlyWins[month]),
    coins:p.coins+coins+levelGain*100+eventBonus+duplicateBoardGold,gems:p.gems+levelGain*5,
    xp,level,completedStages,islandProgress,stageStars,wins:p.wins+(match.victory?1:0),
    eventActive:match.mode==='event'?(match.victory&&!eventFinished):p.eventActive,
    eventWins:match.mode==='event'?(match.victory?p.eventWins+1:0):p.eventWins,
    eventTrophies:p.eventTrophies+(eventFinished?1:0),
    ownedBoards:eventFinished&&!p.ownedBoards.includes(eventBoard)?
      [...ownedBoards,eventBoard]:ownedBoards,
    ownedBombs,ownedFlags,
    dailyStats:{...daily,matches:daily.matches+1,wins:daily.wins+(match.victory?1:0),
      rankedWins:daily.rankedWins+(isRanked&&match.victory?1:0),
      journeyWins:daily.journeyWins+(match.mode==='journey'&&match.victory?1:0)},
    losses:p.losses+(match.victory?0:1),
    rankedRating:nextRating,
    pendingRankedResults:isRanked?[...p.pendingRankedResults,{
      playerId:p.playerCode,matchId:match.id,won:match.victory,
      opponentRating:match.botRating??1000,clearPercent:boardClearedPct,
      name:p.displayName,skin:p.selectedSkin,
      region:p.region}]:p.pendingRankedResults,
    rankedHistory:isRanked?[{won:match.victory,delta:ratingDelta,rating:nextRating,matchId:match.id,
      opponent:match.botName??'Rival'},...p.rankedHistory].slice(0,10):p.rankedHistory,
    rankedWins:p.rankedWins+(match.mode==='ranked'&&match.victory?1:0),
    rankedLosses:p.rankedLosses+(match.mode==='ranked'&&!match.victory?1:0),
    fastestWin:match.victory?Math.min(p.fastestWin??Infinity,match.time):p.fastestWin};
  return {...state,profile,match:{...match,awarded:true,awardedCoins:coins,awardedXp:earnedXp,
    boardClearedPct:isRanked?boardClearedPct:undefined,
    ratingMultiplier:isRanked?ratingMultiplier:undefined,
    ratingDelta:isRanked?ratingDelta:undefined,
    ratingBefore:isRanked?p.rankedRating:undefined,
    ratingAfter:isRanked?nextRating:undefined},
    message:`${match.victory?'Victory!':'Defeat'} +${coins} gold · +${earnedXp} XP${
      eventFinished?eventBonus?' · Event prize: +4,000 gold':' · Event prize: Ember board':''}${
      islandCompletedNow?` · Island clear: ${duplicateBoardGold?'+1,000 gold':`${islands[match.island].name} board`}${
        islandReward?.bomb?' + bomb':''}${islandReward?.flag?' + flag':''}`:''}${
      isRanked?` · ${ratingDelta>=0?'+':''}${ratingDelta} RP`:''}`};
}

function reducer(state:State,action:Action):State {
  const p=state.profile;
  switch(action.type) {
    case 'boot': return {...state,ready:true,profile:action.profile,match:action.match};
    case 'restoreCloud': return {...state,profile:{...initialProfile,...action.profile},match:null,message:null};
    case 'start': return state.match&&!state.match.ended?state:
      {...state,match:createMatch(action.mode,p.selectedSkin,action.island,
      action.stage,action.difficulty,action.mode==='ranked'?[]:action.bonuses),message:null};
    case 'eventEnter':return p.coins>=2000&&!p.eventActive?
      {...state,profile:{...p,coins:p.coins-2000,eventActive:true,eventWins:0},
        match:createMatch('event',p.selectedSkin,1,1,'medium',[]),message:null}:
      {...state,message:p.eventActive?'Finish your current event first':'Need 2,000 gold'};
    case 'eventRound':return p.eventActive&&p.eventWins>0&&p.eventWins<10&&
      (!state.match||state.match.mode==='event'&&state.match.ended&&state.match.awarded)?
      {...state,match:createMatch('event',p.selectedSkin,1,p.eventWins+1,'medium',[]),message:null}:state;
    case 'completeTutorial':return {...state,profile:{...p,tutorialSeen:true}};
    case 'setLanguage':return {...state,profile:{...p,language:action.language}};
    case 'redeemPromo': {
      if(!testPromosEnabled)return {...state,message:'Promo codes are unavailable in this build'};
      const promo=findPromoCode(action.code);
      if(!promo)return {...state,message:'Invalid promo code'};
      if(p.redeemedPromoCodes.includes(promo.code))
        return {...state,message:'This promo code was already used'};
      return {...state,profile:{...p,coins:p.coins+promo.coins,gems:p.gems+promo.gems,
        redeemedPromoCodes:[...p.redeemedPromoCodes,promo.code]},
        message:`Promo claimed: +${promo.coins.toLocaleString()} gold · +${promo.gems.toLocaleString()} diamonds`};
    }
    case 'setDisplayName': {
      const name=action.name.trim().replace(/\s+/g,' ');
      if(name.length<3||name.length>20)return {...state,message:'Name must be 3–20 characters'};
      if(name===p.displayName)return {...state,message:'That is already your name'};
      if(p.nameChangesUsed>=2&&p.nameCards<1)
        return {...state,message:'Buy a Name Change Card to change your name again'};
      return {...state,profile:{...p,displayName:name,
        nameChangesUsed:Math.min(2,p.nameChangesUsed+1),
        nameCards:p.nameChangesUsed>=2?p.nameCards-1:p.nameCards},
        message:p.nameChangesUsed>=2?'Name Change Card used':'Name updated'};
    }
    case 'buyNameCard':return p.gems>=100?
      {...state,profile:{...p,gems:p.gems-100,nameCards:p.nameCards+1},
        message:'Name Change Card added'}:
      {...state,message:'Need 100 Diamonds'};
    case 'recordDuo':return p.duoHistory.some(item=>item.roomId===action.roomId)?state:
      {...state,profile:{...p,duoHistory:[{roomId:action.roomId,won:action.won,
        ownScore:action.ownScore,rivalScore:action.rivalScore,date:today()},
        ...p.duoHistory].slice(0,30)}};
    case 'retry': {
      const old=state.match;
      if(!old?.ended||(old.mode!=='journey'&&old.mode!=='classic'))return state;
      // A Classic loss may still be on the revive offer. Record that result
      // before opening a fresh board so the retry cannot skip settlement.
      const settled=old.awarded?state:settle(state,{...old,adOfferResolved:true});
      return {...settled,match:createMatch(old.mode,settled.profile.selectedSkin,
        old.island,old.stage,old.difficulty,old.bonuses),message:null};
    }
    case 'reveal': return state.match?settle(state,reveal(state.match,action.x,action.y)):state;
    case 'flag': {
      if(!state.match)return state;
      const next=toggleFlag(state.match,action.x,action.y);
      if(next===state.match)return state;
      const old=state.match.cells[action.y*state.match.cols+action.x];
      const daily=p.dailyStats.date===today()?p.dailyStats:emptyDailyStats();
      return {...state,match:next,profile:old?.status==='hidden'?
        {...p,dailyStats:{...daily,flags:daily.flags+1}}:p};
    }
    case 'power': return state.match?settle(state,activatePower(state.match,action.power)):state;
    case 'pause': return state.match&&!state.match.ended&&
      state.match.mode!=='ranked'&&state.match.mode!=='2v2'&&
      Boolean(state.match.paused)!==action.paused?
      {...state,match:{...state.match,paused:action.paused}}:state;
    case 'tick': return state.match?.initialized&&!state.match.ended&&!state.match.paused?
      settle(state,advanceBot(completeIfCleared({...state.match,time:state.match.mode==='ranked'&&state.match.startedAt?
        Math.max(state.match.time,Math.floor((Date.now()-state.match.startedAt)/1000)):
        state.match.time+1,
        stunSeconds:Math.max(0,(state.match.stunSeconds??0)-1)},'player'))):state;
    case 'exit': return state.match?.ended&&!state.match.awarded?
      {...settle(state,{...state.match,adOfferResolved:true}),match:null}:
      {...state,match:null};
    case 'surrender':return state.match?settle(state,{...state.match,
      ended:true,victory:false,stunSeconds:0,adOfferResolved:true}):state;
    case 'declineRevive':return state.match?settle(state,{...state.match,
      adOfferResolved:true}):state;
    case 'declineClassicRevive':return state.match?.mode==='classic'?
      settle(state,{...state.match,adOfferResolved:true}):state;
    case 'doubleOfflineCoins': {
      const current=state.match;
      if(!current||['ranked','2v2'].includes(current.mode)||!current.ended||!current.victory||
        !current.awarded||current.coinsDoubled)return state;
      const extra=current.awardedCoins??Math.floor(baseVictoryCoins*rewardMultiplier(current.bonuses.length));
      return {...state,profile:{...p,coins:p.coins+extra},
        match:{...current,coinsDoubled:true},message:`Double Coins claimed: +${extra} gold`};
    }
    case 'claimDailyAdGems': {
      const now=Date.now();
      if(now-(p.lastDailyGemsAt??0)<6*60*60*1000)
        return {...state,message:'20 Diamonds will be ready after 6 hours'};
      return {...state,profile:{...p,gems:p.gems+20,lastDailyGemsAt:now},
        message:'Daily ad bonus: +20 Diamonds'};
    }
    case 'goldRevive':return state.match?.mode==='classic'&&state.match.ended&&
      !state.match.awarded&&!state.match.victory&&!(state.match.classicRevivesUsed??0)?
      p.coins>=100?{...state,profile:{...p,coins:p.coins-100},
        match:{...state.match,ended:false,lives:1,classicRevivesUsed:1,
          adOfferResolved:true},message:'Revived for 100 gold'}:
        {...state,message:'Need 100 gold to revive'}:state;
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
    case 'setLevel':return {...state,profile:{...p,[action.key]:Math.max(0,
      Math.min(1,Math.round(action.value*10)/10))}};
    case 'setMusicTheme':return {...state,profile:{...p,musicTheme:action.value}};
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
      const mission=dailyMissions().find(item=>item.id===action.id);
      const key=`${today()}:${action.id}`;
      if(!mission||p.claimedMissions.includes(key)||
        missionProgress(p,mission.id)<mission.target)return state;
      return {...state,profile:{...p,coins:p.coins+(mission.currency==='coins'?mission.reward:0),
        gems:p.gems+(mission.currency==='gems'?mission.reward:0),
        claimedMissions:[...p.claimedMissions,key]},
        message:`Mission complete: +${mission.reward} ${mission.currency==='gems'?'diamonds':'gold'}`};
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
      const previous=new Date();previous.setDate(previous.getDate()-1);
      const dailyLoginStreak=p.lastDaily===localDate(previous)?p.dailyLoginStreak+1:1;
      return {...state,profile:{...p,coins:p.coins+amount,lastDaily:today(),dailyIndex,
        dailyLoginTotal:p.dailyLoginTotal+1,dailyLoginStreak,
        bestDailyLoginStreak:Math.max(p.bestDailyLoginStreak,dailyLoginStreak)},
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
      if(tier<1||tier>passTierCount||p.level<passRequiredLevel(tier)||
        lane==='premium'&&!p.battlePass)return state;
      const field=lane==='free'?'claimedFreeTiers':'claimedPremiumTiers';
      if(p[field].includes(tier))return state;
      const reward=lane==='free'?100+(tier-1)*25:5+(tier-1)*2;
      const santaGift=lane==='premium'&&tier===1&&!p.ownedSkins.includes('santa');
      return {...state,profile:{...p,[field]:[...p[field],tier],
        ownedSkins:santaGift?[...p.ownedSkins,'santa']:p.ownedSkins,
        coins:p.coins+(lane==='free'?reward:0),gems:p.gems+(lane==='premium'?reward:0)},
        message:`Level ${passRequiredLevel(tier)} reward: +${reward} ${lane==='free'?'gold':'diamonds'}${santaGift?' + Santa!':''}`};
    }
  }
}

const GameContext=createContext<{state:State;dispatch:React.Dispatch<Action>;
  cloudUid:string|null;connectCloud:(uid:string)=>Promise<void>;
  disconnectCloud:()=>Promise<void>}|null>(null);
const KEY='grasshoppers-rn-v1';
const CLOUD_KEY='grasshoppers-cloud-uid-v1';
export function GameProvider({children}:{children:React.ReactNode}) {
  const [state,dispatch]=useReducer(reducer,initialState);
  const syncing=useRef(false);
  const [cloudUid,setCloudUid]=useState<string|null>(null);
  const [authUid,setAuthUid]=useState<string|null>(null);
  useEffect(()=>onAuthStateChanged(auth,user=>{
    setAuthUid(user?.uid??null);
    if(!user)setCloudUid(null);
  }),[]);
  useEffect(()=>{if(!authUid)return;
    void AsyncStorage.getItem(CLOUD_KEY).then(saved=>{
      if(saved===authUid)setCloudUid(authUid);
    });
  },[authUid]);
  const connectCloud=async(uid:string)=>{
    await AsyncStorage.setItem(CLOUD_KEY,uid);
    setCloudUid(uid);
  };
  const disconnectCloud=async()=>{
    setCloudUid(null);
    await AsyncStorage.removeItem(CLOUD_KEY);
  };
  useEffect(()=>{(async()=>{
    try {const raw=await AsyncStorage.getItem(KEY);const saved=raw?JSON.parse(raw):null;
      const legacyOrder=Boolean(saved?.profile)&&
        (saved.profile.islandOrderVersion??1)<islandOrderVersion;
      const sourceIndex=(index:number)=>legacyOrder?oldIslandIndex(index):index;
      const storedProgress:number[]=saved?.profile?.islandProgress??
        Array.from({length:islands.length},(_,i)=>
          Math.max(0,Math.min(30,(saved?.profile?.completedStages??0)-i*30)));
      const ownedBoards=(saved?.profile?.ownedBoards??initialProfile.ownedBoards)
        .map((index:number)=>legacyOrder?currentIslandIndex(index):index)
        .filter((index:number)=>Number.isInteger(index)&&index>=0&&index<islands.length);
      const completedIslands=islands.map((_,i)=>i)
        .filter(i=>(storedProgress[sourceIndex(i)]??0)>=30);
      const completedBombs=completedIslands.flatMap(i=>
        islandCollectibleRewards[i]?.bomb?[islandCollectibleRewards[i].bomb!]:[]);
      const completedFlags=completedIslands.flatMap(i=>
        islandCollectibleRewards[i]?.flag?[islandCollectibleRewards[i].flag!]:[]);
      const storedSelectedBoard=saved?.profile?.selectedBoard??initialProfile.selectedBoard;
      const selectedBoard=legacyOrder?currentIslandIndex(storedSelectedBoard):storedSelectedBoard;
      const previousMatch:Match|null=saved?.match??null;
      const restoredMatch=previousMatch?.scoringVersion===2?previousMatch:
        previousMatch&&['classic','journey'].includes(previousMatch.mode)?{
          ...previousMatch,scoringVersion:2,
          score:Math.round(previousMatch.cells.reduce((total,cell)=>
            total+(cell.status==='revealed'&&!cell.mine?cellScore(cell):0),0)*10)/10,
          startedAt:previousMatch.initialized?Date.now()-previousMatch.time*1000:undefined,
        }:null;
      const migratedMatch=restoredMatch&&legacyOrder?{
        ...restoredMatch,island:currentIslandIndex(restoredMatch.island)}:restoredMatch;
      dispatch({type:'boot',profile:{...initialProfile,...saved?.profile,
        language:saved?.profile?.language==='ka'||saved?.profile?.language==='ru'?
          saved.profile.language:'en',
        redeemedPromoCodes:Array.isArray(saved?.profile?.redeemedPromoCodes)?
          saved.profile.redeemedPromoCodes:[],
        islandOrderVersion,
        ownedBoards:[...new Set([0,...ownedBoards,...completedIslands])],
        selectedBoard:ownedBoards.includes(selectedBoard)||completedIslands.includes(selectedBoard)?
          selectedBoard:0,
        passScheduleVersion:2,
        claimedFreeTiers:saved?.profile?.passScheduleVersion===2?
          saved.profile.claimedFreeTiers??[]:
          Array.from({length:Math.min((saved?.profile?.claimedFreeTiers??[]).length,
            unlockedPassTiers(saved?.profile?.level??initialProfile.level))},(_,i)=>i+1),
        claimedPremiumTiers:saved?.profile?.passScheduleVersion===2?
          saved.profile.claimedPremiumTiers??[]:
          Array.from({length:Math.min((saved?.profile?.claimedPremiumTiers??[]).length,
            unlockedPassTiers(saved?.profile?.level??initialProfile.level))},(_,i)=>i+1),
        selectedSkin:characters.some(c=>c.id===saved?.profile?.selectedSkin)?
          saved.profile.selectedSkin:'firefighter',
        ownedSkins:[...new Set<CharacterId>(['firefighter',
          ...(saved?.profile?.ownedSkins??[]).filter((id:string)=>
            characters.some(c=>c.id===id))])],
        friends:saved?.profile?.friends??[],
        pendingFriendRequests:saved?.profile?.pendingFriendRequests??[],
        claimedMissions:saved?.profile?.claimedMissions??[],
        dailyStats:saved?.profile?.dailyStats??emptyDailyStats(),
        eventActive:saved?.profile?.eventActive??false,
        eventWins:saved?.profile?.eventWins??0,
        eventTrophies:saved?.profile?.eventTrophies??0,
        tutorialSeen:saved?.profile?.tutorialSeen??Boolean(saved?.profile),
        rankedHistory:saved?.profile?.rankedHistory??[],
        duoHistory:saved?.profile?.duoHistory??[],
        pendingRankedResults:(saved?.profile?.pendingRankedResults??[])
          .map((result:Profile['pendingRankedResults'][number])=>({
            ...result,clearPercent:result.clearPercent??0})),
        region:saved?.profile?.region??'GE',
        ownedBombs:[...new Set<PropId>(['meadow',...(saved?.profile?.ownedBombs??initialProfile.ownedBombs),...completedBombs])],
        ownedFlags:[...new Set<PropId>(['meadow',...(saved?.profile?.ownedFlags??initialProfile.ownedFlags),...completedFlags])],
        selectedBomb:saved?.profile?.selectedBomb==='obsidian'?'meadow':
          saved?.profile?.selectedBomb??initialProfile.selectedBomb,
        selectedFlag:saved?.profile?.selectedFlag==='obsidian'?'meadow':
          saved?.profile?.selectedFlag??initialProfile.selectedFlag,
        stageStars:Array.from({length:islands.length},(_,i)=>
          saved?.profile?.stageStars?.[sourceIndex(i)]??Array(30).fill(0)),
        classicBestTimes:{...initialProfile.classicBestTimes,
          ...saved?.profile?.classicBestTimes},
        islandProgress:Array.from({length:islands.length},(_,i)=>
          storedProgress[sourceIndex(i)]??0),
        playerCode:saved?.profile?.playerCode??`GH-${Math.floor(100000+Math.random()*900000)}`,
        displayName:saved?.profile?.displayName??'Explorer'},
        match:characters.some(c=>c.id===migratedMatch?.skin)?migratedMatch:null});}
    catch {dispatch({type:'boot',profile:{...initialProfile,
      playerCode:`GH-${Math.floor(100000+Math.random()*900000)}`},match:null});}
  })();},[]);
  useEffect(()=>{if(state.ready) AsyncStorage.setItem(KEY,JSON.stringify({profile:state.profile,match:state.match}));},
    [state.ready,state.profile,state.match]);
  useEffect(()=>{
    if(!state.ready||!cloudUid||authUid!==cloudUid)return;
    const timer=setTimeout(()=>{
      void writeCloudProfile(cloudUid,state.profile).catch(error=>
        console.warn('Cloud backup failed:',error));
    },1200);
    return()=>clearTimeout(timer);
  },[state.ready,state.profile,cloudUid,authUid]);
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
  const value=useMemo(()=>({state,dispatch,cloudUid,connectCloud,disconnectCloud}),[state,cloudUid]);
  return <GameContext.Provider value={value}>
    <LanguageContext.Provider value={state.profile.language}>{children}</LanguageContext.Provider>
  </GameContext.Provider>;
}
export function useGame() {const value=useContext(GameContext);if(!value)throw Error('GameProvider missing');return value;}
