import type {Profile} from './store';

export type DailyMetric='matches'|'wins'|'rankedWins'|'journeyWins'|'flags';
export type DailyStats={date:string;matches:number;wins:number;rankedWins:number;
  journeyWins:number;flags:number};
export type Mission={id:string;title:string;detail:string;metric:DailyMetric;
  target:number;reward:number;currency:'coins'|'gems';route:string};
export type MissionId=string;
export const localDate=(value=new Date())=>`${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;
export const emptyDailyStats=(date=localDate()):DailyStats=>({date,matches:0,wins:0,
  rankedWins:0,journeyWins:0,flags:0});
const groups:{metric:DailyMetric;title:string;detail:string;route:string}[]=[
  {metric:'matches',title:'Play matches',detail:'Finish matches today',route:'/'},
  {metric:'wins',title:'Claim victories',detail:'Win matches today',route:'/'},
  {metric:'rankedWins',title:'Ranked challenger',detail:'Win ranked matches today',route:'/online?mode=ranked'},
  {metric:'journeyWins',title:'Island explorer',detail:'Clear Journey stages today',route:'/journey'},
  {metric:'flags',title:'Careful marker',detail:'Place flags on hidden tiles today',route:'/setup?mode=classic'},
];
export const missions:Mission[]=groups.flatMap(group=>Array.from({length:10},(_,index)=>{
  const target=index+1;
  return {id:`${group.metric}_${target}`,title:`${group.title} · ${target}`,
    detail:group.detail,metric:group.metric,target,reward:75+target*25,
    currency:'coins' as const,route:group.route};
}));
export function dailyMissions(date=localDate()):Mission[]{
  const day=Math.floor(new Date(`${date}T12:00:00`).getTime()/86400000);
  const hardMetric=day%2===0?'matches':'rankedWins';
  const hardTarget=hardMetric==='matches'?10:5;
  const hard=missions.find(m=>m.metric===hardMetric&&m.target===hardTarget)!;
  const gold=missions.filter(m=>m.id!==hard.id);
  const selected:Mission[]=[{...hard,reward:10,currency:'gems',
    title:hardMetric==='matches'?'Marathon · 10 matches':'Ranked ace · 5 wins'}];
  for(let i=0;selected.length<7;i++){
    const candidate=gold[(day*13+i*17+gold.length*1000)%gold.length];
    if(!selected.some(m=>m.id===candidate.id))selected.push(candidate);
  }
  return selected;
}
export function missionProgress(profile:Profile,id:MissionId){
  const mission=missions.find(item=>item.id===id);
  if(!mission||profile.dailyStats.date!==localDate())return 0;
  return profile.dailyStats[mission.metric];
}
export const claimableMissions=(profile:Profile)=>dailyMissions().filter(m=>
  missionProgress(profile,m.id)>=m.target&&
  !profile.claimedMissions.includes(`${localDate()}:${m.id}`));
