import type {Profile} from './store';
import {images} from './assets';
import {localDate} from './missions';

export type TrophyCategory='Adventure'|'Monthly'|'Daily'|'Streak'|'Mastery';
export type Trophy={id:string;title:string;detail:string;category:TrophyCategory;
  progress:number;target:number;icon:number};

export function trophiesFor(profile:Profile):Trophy[]{
  const month=localDate().slice(0,7);
  const monthly=profile.monthlyWins[month]??0;
  const base:Trophy[]=[
    {id:'first_leap',title:'First Leap',detail:'Win one match',category:'Adventure',
      progress:profile.wins,target:1,icon:images.ui_trophy_achieved_v3},
    {id:'island_explorer',title:'Island Explorer',detail:'Clear 30 Journey stages',category:'Adventure',
      progress:profile.completedStages,target:30,icon:images.ui_trophy_achieved_v3},
    {id:'treasure_keeper',title:'Treasure Keeper',detail:'Own 3 heroes',category:'Adventure',
      progress:profile.ownedSkins.length,target:3,icon:images.ui_trophy_achieved_v3},
    {id:'swift_hopper',title:'Swift Hopper',detail:'Win in under 2 minutes',category:'Mastery',
      progress:profile.fastestWin!=null&&profile.fastestWin<120?1:0,target:1,
      icon:images.ui_trophy_achieved_v3},
    {id:'ember_cup',title:'Ember Cup',detail:'Win an event tournament',category:'Mastery',
      progress:profile.eventTrophies,target:1,icon:images.ui_trophy_achieved_v3},
  ];
  const monthlyTargets=[5,15,30,60,100];
  const dailyTargets=[3,7,14,30,60];
  const streakTargets=[3,7,14,30];
  const art=[images.trophy_1_v1,images.trophy_2_v1,images.trophy_3_v1,
    images.trophy_4_v1,images.trophy_5_v1,images.trophy_6_v1,images.trophy_7_v1,
    images.trophy_8_v1,images.trophy_9_v1,images.trophy_10_v1,images.trophy_11_v1,
    images.trophy_12_v1,images.trophy_13_v1,images.trophy_14_v1,images.trophy_15_v1];
  const monthlyTrophies=monthlyTargets.map((target,index)=>({
    id:`monthly_${target}`,title:`Monthly Victor ${index+1}`,
    detail:`Win ${target} matches in one month`,category:'Monthly' as const,
    progress:Math.min(target,Math.max(monthly,profile.bestMonthlyWins)),target,
    icon:art[index]}));
  const dailyTrophies=dailyTargets.map((target,index)=>({
    id:`daily_${target}`,title:`Daily Visitor ${index+1}`,
    detail:`Claim ${target} daily login rewards`,category:'Daily' as const,
    progress:profile.dailyLoginTotal,target,icon:art[index+5]}));
  const streakTrophies=streakTargets.map((target,index)=>({
    id:`streak_${target}`,title:`Streak Keeper ${index+1}`,
    detail:`Claim rewards ${target} days in a row`,category:'Streak' as const,
    progress:profile.bestDailyLoginStreak,target,icon:art[index+10]}));
  return [...base,...monthlyTrophies,...dailyTrophies,...streakTrophies,{
    id:'grand_250',title:'Grand Champion',detail:'Win 250 matches',category:'Mastery',
    progress:profile.wins,target:250,icon:art[14]}];
}
