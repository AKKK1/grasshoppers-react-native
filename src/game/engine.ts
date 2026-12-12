import { Bonus, ClassicDifficulty, GameMode, CharacterId, classicMines } from './catalog';

// Practice rivals use a small, attributed set of public Counter-Strike handles.
const botHandles=['ZywOo','donk','ropz','m0NESY','sh1ro','flameZ','frozen','Spinx',
  'Twistzz','XANTARES','NiKo','b1t'];
const botSkins:CharacterId[]=['firefighter','tennis','dancer','pilot','shadow_hacker',
  'doctor','explorer','champion','musician','painter'];

export type CellStatus = 'hidden' | 'revealed' | 'flagged';
export type Cell = { x: number; y: number; mine: boolean; count: number; status: CellStatus;
  exploded?: boolean; owner?:'player'|'rival' };
export type Match = {
  id: number; mode: GameMode; island: number; stage: number; difficulty: ClassicDifficulty;
  cols: number; rows: number; mines: number; cells: Cell[]; initialized: boolean;
  lives: number; time: number; score: number; ended: boolean; victory: boolean; awarded: boolean;
  paused?:boolean;
  skin: CharacterId; hopper: { x: number; y: number; fromX: number; fromY: number; serial: number };
  bonuses: Bonus[]; used: Bonus[];
  rivalCleared?: number; rivalScore?:number; botName?:string; botSkin?:CharacterId; botRating?:number;
  centerFirst?:'player'|'rival';
  scoringVersion?:number;
  startedAt?:number;
  botAttemptsLeft?:number;botStunSeconds?:number;
  awardedCoins?:number;coinsDoubled?:boolean;awardedXp?:number;xpDoubled?:boolean;
  boardClearedPct?:number;ratingMultiplier?:number;
  ratingDelta?:number; ratingBefore?:number; ratingAfter?:number;
  botHopper?:{x:number;y:number;serial:number};
  stunSeconds?:number; attemptsLeft?:number;
  rewardedRevivesUsed?:number; adOfferResolved?:boolean;
  classicRevivesUsed?:number;
};

const competitive=(match:Match)=>match.mode==='ranked'||match.mode==='2v2'||match.mode==='event';
export function competitiveOutcome(match:Match,lastMover:'player'|'rival'){
  const playerTenths=Math.round(match.score*10),rivalTenths=Math.round((match.rivalScore??0)*10);
  if(playerTenths!==rivalTenths)return playerTenths>rivalTenths;
  if(match.centerFirst)return match.centerFirst==='player';
  return lastMover==='player';
}
export const cellScore=(cell:Cell)=>cell.count===0?.3:cell.count;
export function safeRemaining(match:Match){
  return match.initialized?match.cells.filter(c=>!c.mine&&c.status!=='revealed').length:
    match.cols*match.rows-match.mines;
}
export function completeIfCleared(match:Match,lastMover:'player'|'rival',recoverFlags=false):Match{
  if(match.ended||!match.initialized)return match;
  const hiddenSafe=match.cells.some(c=>!c.mine&&c.status==='hidden');
  const wrongFlags=match.cells.filter(c=>!c.mine&&c.status==='flagged');
  if(hiddenSafe||wrongFlags.length>(recoverFlags?2:0))return match;
  const cells=wrongFlags.length?match.cells.map(c=>!c.mine&&c.status==='flagged'?
    {...c,status:'revealed' as const}:c):match.cells;
  const complete={...match,cells};
  return {...complete,ended:true,victory:!competitive(complete)||
    competitiveOutcome(complete,lastMover)};
}
export function playerClearedPercent(match:Match){
  const safe=match.cols*match.rows-match.mines;
  return safe?Math.min(100,Math.floor(100*match.cells.filter(c=>
    !c.mine&&c.status==='revealed'&&c.owner==='player').length/safe)):0;
}
const addScore=(current:number,earned:number)=>Math.round((current+earned)*10)/10;
export function zoneProgress(match:Match){
  const centerStart=Math.round(match.rows*.4),ownStart=Math.round(match.rows*.6);
  const totals=[0,0,0],opened=[0,0,0];
  for(const cell of match.cells){
    if(cell.mine)continue;
    const zone=cell.y>=ownStart?0:cell.y>=centerStart?1:2;
    totals[zone]++;
    if(cell.status==='revealed')opened[zone]++;
  }
  const own=totals[0]?opened[0]/totals[0]:0;
  const center=totals[1]?opened[1]/totals[1]:0;
  const rival=totals[2]?opened[2]/totals[2]:0;
  return {own,center,rival,centerStart,ownStart,centerUnlocked:own>=.75,rivalUnlocked:center>=.75};
}
export function canEnterCompetitiveZone(match:Match,y:number){
  if(!competitive(match))return true;
  const zones=zoneProgress(match);
  return y>=zones.ownStart ||
    (y>=zones.centerStart?zones.centerUnlocked:zones.centerUnlocked&&zones.rivalUnlocked);
}

export function createMatch(mode: GameMode, skin: CharacterId, island = 0, stage = 1,
  difficulty: ClassicDifficulty = 'medium', bonuses: Bonus[] = []): Match {
  const cols = 13;
  const rows = 25;
  const mines = mode !== 'journey' ? classicMines[difficulty] :
    Math.floor(cols * rows * (0.09 + ((stage - 1) / 29) * 0.13));
  return {
    id: Date.now(), mode, island, stage, difficulty, cols, rows, mines,
    cells: Array.from({length: cols * rows}, (_, i) => ({
      x: i % cols, y: Math.floor(i / cols), mine: false, count: 0, status: 'hidden' as const,
    })),
    initialized: false, lives: mode !== 'journey' ? 1 : 2,
    time: 0, score: 0, ended: false, victory: false, awarded: false,
    skin, hopper: {x:mode==='ranked'||mode==='2v2'||mode==='event'?2:Math.floor(cols/2), y: rows-2,
      fromX:mode==='ranked'||mode==='2v2'||mode==='event'?2:Math.floor(cols/2), fromY: rows-2, serial: 0},
    bonuses, used: [], rivalCleared:mode==='ranked'||mode==='2v2'||mode==='event'?0:undefined,
    rivalScore:mode==='ranked'||mode==='2v2'||mode==='event'?0:undefined,
    scoringVersion:2,
    botName:botHandles[Math.floor(Math.random()*botHandles.length)],
    botSkin:botSkins[Math.floor(Math.random()*botSkins.length)],
    botRating:950+Math.round(Math.random()*200),
    botHopper:{x:Math.floor(cols/2),y:1,serial:0},
    botAttemptsLeft:3,botStunSeconds:0,
    stunSeconds:0,attemptsLeft:mode==='ranked'||mode==='2v2'||mode==='event'?3:undefined,
    rewardedRevivesUsed:0,adOfferResolved:false,
      classicRevivesUsed:0,
  };
}

const neighbours = (cols: number, rows: number, x: number, y: number) => {
  const result: number[] = [];
  for (let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) {
    if (!dx && !dy) continue;
    const nx=x+dx, ny=y+dy;
    if(nx>=0 && nx<cols && ny>=0 && ny<rows) result.push(ny*cols+nx);
  }
  return result;
};

function initialize(match: Match, safeX: number, safeY: number): Match {
  if(match.initialized) return match;
  const cells = match.cells.map(c => ({...c}));
  const candidates = cells.map((_,i)=>i).filter(i =>
    Math.abs(cells[i].x-safeX)>1 || Math.abs(cells[i].y-safeY)>1);
  for(let i=candidates.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [candidates[i],candidates[j]]=[candidates[j],candidates[i]];
  }
  for(const i of candidates.slice(0,match.mines)) cells[i].mine=true;
  for(const c of cells) if(!c.mine) c.count=neighbours(match.cols,match.rows,c.x,c.y)
    .filter(i=>cells[i].mine).length;
  return {...match, cells, initialized:true,startedAt:match.startedAt??Date.now()};
}

function safeFlood(match: Match, first: number): Match {
  const cells = match.cells.slice();
  const queue=[first];
  const zones=competitive(match)?zoneProgress(match):null;
  const allowed=(y:number)=>!zones||y>=zones.ownStart||
    (y>=zones.centerStart?zones.centerUnlocked:zones.rivalUnlocked);
  let earned=0;
  for(let head=0;head<queue.length;head++) {
    const index=queue[head];
    const cell=cells[index];
    if(cell.status!=='hidden'||cell.mine||!allowed(cell.y)) continue;
    cells[index]={...cell,status:'revealed',owner:'player'}; earned+=cellScore(cell);
    if(cell.count===0) for(const n of neighbours(match.cols,match.rows,cell.x,cell.y)) {
      if(cells[n].status==='hidden'&&!cells[n].mine) queue.push(n);
    }
  }
  const enteredCenter=zones&&cells.some((cell,index)=>
    cell.status==='revealed'&&match.cells[index].status!=='revealed'&&
    cell.y>=zones.centerStart&&cell.y<zones.ownStart);
  const next={...match,cells,score:addScore(match.score,earned),
    centerFirst:match.centerFirst??(enteredCenter?'player':undefined)};
  return completeIfCleared(next,'player',true);
}

export function reveal(match: Match, x: number, y: number): Match {
  if(match.ended || (match.stunSeconds??0)>0 || x<0 || y<0 || x>=match.cols || y>=match.rows) return match;
  if(!canEnterCompetitiveZone(match,y))return match;
  const index=y*match.cols+x;
  if(match.cells[index].status!=='hidden') return match;
  const ready=initialize(match,x,y);
  const cell=ready.cells[index];
  let result: Match;
  if(cell.mine) {
    const cells=ready.cells.slice();
    cells[index]={...cells[index],status:'revealed',exploded:true};
    const lives=ready.lives-1;
    if(competitive(ready)){
      const attemptsLeft=(ready.attemptsLeft??3)-1;
      result={...ready,cells,lives:attemptsLeft>0?1:0,
        attemptsLeft,stunSeconds:attemptsLeft>0?5:0,ended:attemptsLeft<=0,victory:false};
    }else result={...ready,cells,lives,ended:lives<=0,victory:false};
  } else result=safeFlood(ready,index);
  return {...result,hopper:{x,y,fromX:match.hopper.x,fromY:match.hopper.y,
    serial:match.hopper.serial+1}};
}

export function toggleFlag(match: Match,x: number,y: number): Match {
  if(match.ended||(match.stunSeconds??0)>0||x<0||y<0||x>=match.cols||y>=match.rows) return match;
  if(!canEnterCompetitiveZone(match,y))return match;
  const index=y*match.cols+x, target=match.cells[index];
  if(target.status==='revealed') return match;
  const cells=match.cells.slice();
  cells[index]={...target,status:target.status==='flagged'?'hidden':'flagged'};
  return {...match,cells};
}

export function activatePower(match: Match, power: Bonus): Match {
  if(match.ended||(match.stunSeconds??0)>0||match.used.includes(power)||!match.bonuses.includes(power)) return match;
  if(power==='life') return {...match,lives:match.lives+1,used:[...match.used,power]};
  const ready=match.initialized?match:initialize(match,match.hopper.x,match.hopper.y);
  const cells=ready.cells.slice();
  const candidates=cells.filter(c=>c.status==='hidden'&&canEnterCompetitiveZone(ready,c.y)&&
    (power==='mark'?c.mine:!c.mine));
  if(!candidates.length) return match;
  const selected=power==='mark'?[candidates[Math.floor(Math.random()*candidates.length)]]:
    candidates.sort(()=>Math.random()-.5).slice(0,4);
  for(const c of selected){const index=c.y*match.cols+c.x;
    cells[index]={...cells[index],status:power==='mark'?'flagged':'revealed',
      owner:power==='reveal'?'player':cells[index].owner};}
  const earned=power==='reveal'?selected.reduce((sum,cell)=>sum+cellScore(cell),0):0;
  return completeIfCleared({...ready,cells,score:addScore(ready.score,earned),
    used:[...match.used,power]},'player',true);
}

export const clearedFraction = (match: Match) => {
  const safe=match.cols*match.rows-match.mines;
  return safe ? match.cells.filter(c=>!c.mine&&c.status==='revealed').length/safe : 0;
};

export function advanceBot(match:Match):Match {
  if(!competitive(match)||!match.initialized||match.ended)return match;
  if((match.botAttemptsLeft??3)<=0)return match;
  if((match.botStunSeconds??0)>0)return {...match,
    botStunSeconds:(match.botStunSeconds??0)-1};
  const {centerStart,ownStart}=zoneProgress(match);
  const ratio=(cells:Cell[])=>cells.length?
    cells.filter(c=>c.status==='revealed').length/cells.length:0;
  const top=match.cells.filter(c=>c.y<centerStart&&!c.mine);
  const middle=match.cells.filter(c=>c.y>=centerStart&&c.y<ownStart&&!c.mine);
  const topReady=ratio(top)>=.75,centerReady=ratio(middle)>=.75;
  const remaining=match.cells.filter(c=>c.status==='hidden'&&
    (c.y<centerStart||topReady&&c.y<ownStart||topReady&&centerReady));
  if(!remaining.length)return match;
  // The bot reads visible clues. It does not inspect hidden mine values when
  // choosing a move, except for the same protected first move as the player.
  if(Math.random()>.42)return match;
  const firstMove=(match.rivalCleared??0)===0&&(match.botAttemptsLeft??3)===3;
  const options=firstMove?remaining.filter(c=>!c.mine):remaining;
  const clues=match.cells.filter(c=>c.status==='revealed'&&!c.mine&&c.count>0);
  const hiddenCount=match.cells.filter(c=>c.status==='hidden').length;
  const baseRisk=match.mines/Math.max(1,hiddenCount);
  const risk=(candidate:Cell)=>{
    const estimates:number[]=[];
    for(const clue of clues){
      if(Math.abs(clue.x-candidate.x)>1||Math.abs(clue.y-candidate.y)>1)continue;
      const adjacent=neighbours(match.cols,match.rows,clue.x,clue.y)
        .map(index=>match.cells[index]);
      const hidden=adjacent.filter(cell=>cell.status==='hidden').length;
      const flagged=adjacent.filter(cell=>cell.status==='flagged').length;
      if(hidden)estimates.push(Math.max(0,Math.min(1,(clue.count-flagged)/hidden)));
    }
    return estimates.length?Math.max(...estimates):baseRisk;
  };
  const minRisk=Math.min(...options.map(risk));
  const safest=options.filter(candidate=>risk(candidate)<=minRisk+.001);
  const target=safest[Math.floor(Math.random()*safest.length)];
  const index=target.y*match.cols+target.x,cells=match.cells.slice();
  if(target.mine){
    cells[index]={...target,status:'revealed',exploded:true,owner:'rival'};
    const attempts=(match.botAttemptsLeft??3)-1;
    return {...match,cells,botAttemptsLeft:attempts,botStunSeconds:attempts>0?3:0,
      botHopper:{x:target.x,y:target.y,serial:(match.botHopper?.serial??0)+1},
      ended:false,victory:false};
  }
  cells[index]={...target,status:'revealed',owner:'rival'};
  const centerFirst=match.centerFirst??(target.y>=centerStart&&target.y<ownStart?'rival':undefined);
  const next={...match,cells,rivalCleared:(match.rivalCleared??0)+1,
    rivalScore:addScore(match.rivalScore??0,cellScore(target)),centerFirst};
  return completeIfCleared({...next,
    botHopper:{x:target.x,y:target.y,serial:(match.botHopper?.serial??0)+1}},
    'rival',true);
}
