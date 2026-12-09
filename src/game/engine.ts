import { Bonus, ClassicDifficulty, GameMode, CharacterId, classicMines } from './catalog';

// Practice rivals use a small, attributed set of public Counter-Strike handles.
const botHandles=['ZywOo','donk','ropz','m0NESY','sh1ro','flameZ','frozen','Spinx',
  'Twistzz','XANTARES','NiKo','b1t'];
const botSkins:CharacterId[]=['firefighter','tennis','dancer','pilot','shadow_hacker',
  'doctor','explorer','champion','musician','painter'];

export type CellStatus = 'hidden' | 'revealed' | 'flagged';
export type Cell = { x: number; y: number; mine: boolean; count: number; status: CellStatus; exploded?: boolean };
export type Match = {
  id: number; mode: GameMode; island: number; stage: number; difficulty: ClassicDifficulty;
  cols: number; rows: number; mines: number; cells: Cell[]; initialized: boolean;
  lives: number; time: number; score: number; ended: boolean; victory: boolean; awarded: boolean;
  paused?:boolean;
  skin: CharacterId; hopper: { x: number; y: number; fromX: number; fromY: number; serial: number };
  bonuses: Bonus[]; used: Bonus[];
  rivalCleared?: number; botName?:string; botSkin?:CharacterId; botRating?:number;
  ratingDelta?:number; ratingBefore?:number; ratingAfter?:number;
  botHopper?:{x:number;y:number;serial:number};
  stunSeconds?:number; attemptsLeft?:number;
  rewardedRevivesUsed?:number; adOfferResolved?:boolean;
  classicRevivesUsed?:number;
};

const competitive=(match:Match)=>match.mode==='ranked'||match.mode==='2v2';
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
  const cols = 12;
  const rows = mode === 'journey' ? 18 : 22;
  const mines = mode !== 'journey' ? classicMines[difficulty] :
    Math.floor(cols * rows * (0.09 + ((stage - 1) / 29) * 0.13));
  return {
    id: Date.now(), mode, island, stage, difficulty, cols, rows, mines,
    cells: Array.from({length: cols * rows}, (_, i) => ({
      x: i % cols, y: Math.floor(i / cols), mine: false, count: 0, status: 'hidden' as const,
    })),
    initialized: false, lives: mode !== 'journey' ? 1 : 2,
    time: 0, score: 0, ended: false, victory: false, awarded: false,
    skin, hopper: {x:mode==='ranked'||mode==='2v2'?2:Math.floor(cols/2), y: rows-2,
      fromX:mode==='ranked'||mode==='2v2'?2:Math.floor(cols/2), fromY: rows-2, serial: 0},
    bonuses, used: [], rivalCleared:mode==='ranked'||mode==='2v2'?0:undefined,
    botName:botHandles[Math.floor(Math.random()*botHandles.length)],
    botSkin:botSkins[Math.floor(Math.random()*botSkins.length)],
    botRating:950+Math.round(Math.random()*200),
    botHopper:{x:Math.floor(cols/2),y:1,serial:0},
    stunSeconds:0,attemptsLeft:mode==='ranked'||mode==='2v2'?3:undefined,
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
  return {...match, cells, initialized:true};
}

function safeFlood(match: Match, first: number): Match {
  const cells = match.cells.slice();
  const queue=[first];
  const zones=competitive(match)?zoneProgress(match):null;
  const allowed=(y:number)=>!zones||y>=zones.ownStart||
    (y>=zones.centerStart?zones.centerUnlocked:zones.rivalUnlocked);
  let cleared=0;
  for(let head=0;head<queue.length;head++) {
    const index=queue[head];
    const cell=cells[index];
    if(cell.status!=='hidden'||cell.mine||!allowed(cell.y)) continue;
    cells[index]={...cell,status:'revealed'}; cleared++;
    if(cell.count===0) for(const n of neighbours(match.cols,match.rows,cell.x,cell.y)) {
      if(cells[n].status==='hidden'&&!cells[n].mine) queue.push(n);
    }
  }
  const allSafe = cells.every(c=>c.mine||c.status==='revealed');
  return {...match,cells,score:match.score+cleared*10,ended:allSafe,victory:allSafe};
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
    cells[index]={...cells[index],status:power==='mark'?'flagged':'revealed'};}
  const cleared=power==='reveal'?selected.length:0;
  const allSafe=cells.every(c=>c.mine||c.status==='revealed');
  return {...ready,cells,score:ready.score+cleared*10,ended:allSafe,victory:allSafe,
    used:[...match.used,power]};
}

export const clearedFraction = (match: Match) => {
  const safe=match.cols*match.rows-match.mines;
  return safe ? match.cells.filter(c=>!c.mine&&c.status==='revealed').length/safe : 0;
};

export function advanceBot(match:Match):Match {
  if(!competitive(match)||!match.initialized||match.ended)return match;
  const {centerStart}=zoneProgress(match);
  const remaining=match.cells.filter(c=>c.y<centerStart&&!c.mine&&c.status==='hidden');
  if(!remaining.length)return {...match,ended:true,victory:false};
  // One deliberate move every few beats keeps the local practice rival beatable.
  if(Math.random()>.42)return match;
  const target=remaining[Math.floor(Math.random()*remaining.length)];
  const index=target.y*match.cols+target.x,cells=match.cells.slice();
  cells[index]={...target,status:'revealed'};
  return {...match,cells,rivalCleared:(match.rivalCleared??0)+1,
    botHopper:{x:target.x,y:target.y,serial:(match.botHopper?.serial??0)+1},
    ended:remaining.length===1,victory:false};
}
