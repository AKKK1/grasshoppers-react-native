import type {Profile} from './store';

export const missions=[
  {id:'first_step',title:'First step',detail:'Clear your first Journey stage',target:1,reward:100,route:'/journey'},
  {id:'island_path',title:'Island path',detail:'Clear 5 Journey stages',target:5,reward:250,route:'/journey'},
  {id:'first_rival',title:'First rival',detail:'Win 1 ranked match',target:1,reward:150,route:'/online?mode=ranked'},
  {id:'ranked_streak',title:'Ranked challenger',detail:'Win 5 ranked matches',target:5,reward:400,route:'/online?mode=ranked'},
  {id:'first_island',title:'Island master',detail:'Complete 30 stages on an island',target:30,reward:500,route:'/journey'},
] as const;

export type MissionId=typeof missions[number]['id'];
export function missionProgress(profile:Profile,id:MissionId){
  if(id==='first_rival'||id==='ranked_streak')return profile.rankedWins;
  if(id==='first_island')return Math.max(...profile.islandProgress);
  return profile.completedStages;
}
export const claimableMissions=(profile:Profile)=>missions.filter(m=>
  missionProgress(profile,m.id)>=m.target&&!profile.claimedMissions.includes(m.id));
