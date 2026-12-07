import { Bonus, ClassicDifficulty, GameMode, CharacterId, classicMines } from './catalog';

export type CellStatus = 'hidden' | 'revealed' | 'flagged';
export type Cell = { x: number; y: number; mine: boolean; count: number; status: CellStatus; exploded?: boolean };
export type Match = {
  id: number; mode: GameMode; island: number; stage: number; difficulty: ClassicDifficulty;
  cols: number; rows: number; mines: number; cells: Cell[]; initialized: boolean;
  lives: number; time: number; score: number; ended: boolean; victory: boolean; awarded: boolean;
  skin: CharacterId; hopper: { x: number; y: number; fromX: number; fromY: number; serial: number };
  bonuses: Bonus[]; used: Bonus[];
  rivalCleared?: number;
};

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
    initialized: false, lives: mode !== 'journey' ? (bonuses.includes('life') ? 2 : 1) :
      (bonuses.includes('life') ? 3 : 2),
    time: 0, score: 0, ended: false, victory: false, awarded: false,
    skin, hopper: {x: Math.floor(cols/2), y: rows-2, fromX: Math.floor(cols/2), fromY: rows-2, serial: 0},
    bonuses, used: bonuses.includes('life') ? ['life'] : [], rivalCleared:mode==='ranked'?0:undefined,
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
  let result: Match = {...match, cells, initialized:true};
  if(match.bonuses.includes('mark')) result=activatePower(result,'mark');
  if(match.bonuses.includes('reveal')) result=activatePower(result,'reveal');
  return result;
}

function safeFlood(match: Match, first: number): Match {
  const cells = match.cells.slice();
  const queue=[first];
  let cleared=0;
  while(queue.length) {
    const index=queue.shift()!;
    const cell=cells[index];
    if(cell.status!=='hidden'||cell.mine) continue;
    cells[index]={...cell,status:'revealed'}; cleared++;
    if(cell.count===0) for(const n of neighbours(match.cols,match.rows,cell.x,cell.y)) {
      if(cells[n].status==='hidden'&&!cells[n].mine) queue.push(n);
    }
  }
  const allSafe = cells.every(c=>c.mine||c.status==='revealed');
  return {...match,cells,score:match.score+cleared*10,ended:allSafe,victory:allSafe};
}

export function reveal(match: Match, x: number, y: number): Match {
  if(match.ended || x<0 || y<0 || x>=match.cols || y>=match.rows) return match;
  const index=y*match.cols+x;
  if(match.cells[index].status!=='hidden') return match;
  const ready=initialize(match,x,y);
  const cell=ready.cells[index];
  let result: Match;
  if(cell.mine) {
    const cells=ready.cells.slice();
    cells[index]={...cells[index],status:'revealed',exploded:true};
    const lives=ready.lives-1;
    result={...ready,cells,lives,ended:lives<=0,victory:false};
  } else result=safeFlood(ready,index);
  return {...result,hopper:{x,y,fromX:match.hopper.x,fromY:match.hopper.y,
    serial:match.hopper.serial+1}};
}

export function toggleFlag(match: Match,x: number,y: number): Match {
  if(match.ended||x<0||y<0||x>=match.cols||y>=match.rows) return match;
  const index=y*match.cols+x, target=match.cells[index];
  if(target.status==='revealed') return match;
  const cells=match.cells.slice();
  cells[index]={...target,status:target.status==='flagged'?'hidden':'flagged'};
  return {...match,cells};
}

export function activatePower(match: Match, power: Bonus): Match {
  if(match.ended||match.used.includes(power)||!match.initialized) return match;
  if(power==='life') return {...match,lives:match.lives+1,used:[...match.used,power]};
  const cells=match.cells.slice();
  const candidates=cells.filter(c=>c.status==='hidden'&&(power==='mark'?c.mine:!c.mine));
  if(!candidates.length) return match;
  const selected=power==='mark'?[candidates[Math.floor(Math.random()*candidates.length)]]:
    candidates.sort(()=>Math.random()-.5).slice(0,4);
  for(const c of selected){const index=c.y*match.cols+c.x;
    cells[index]={...cells[index],status:power==='mark'?'flagged':'revealed'};}
  const cleared=power==='reveal'?selected.length:0;
  const allSafe=cells.every(c=>c.mine||c.status==='revealed');
  return {...match,cells,score:match.score+cleared*10,ended:allSafe,victory:allSafe,
    used:[...match.used,power]};
}

export const clearedFraction = (match: Match) => {
  const safe=match.cols*match.rows-match.mines;
  return safe ? match.cells.filter(c=>!c.mine&&c.status==='revealed').length/safe : 0;
};

export function advanceBot(match:Match):Match {
  if(match.mode!=='ranked'||!match.initialized||match.ended)return match;
  const safe=match.cols*match.rows-match.mines;
  const rivalCleared=Math.min(safe,(match.rivalCleared??0)+1+Math.floor(Math.random()*3));
  return {...match,rivalCleared,ended:rivalCleared>=safe,victory:false};
}
