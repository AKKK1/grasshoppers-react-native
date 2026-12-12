const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

// Load the pure game rules without pulling React Native into a Node test runner.
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const js = ts.transpileModule(source, {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  }}).outputText;
  module._compile(js, filename);
};

const {createMatch, zoneProgress, canEnterCompetitiveZone, reveal, toggleFlag, activatePower,
  advanceBot,cellScore,competitiveOutcome,playerClearedPercent} =
  require('../src/game/engine.ts');
const {rankedEloDelta,rankedClearMultiplier}=require('../src/game/rating.ts');
assert.equal(rankedEloDelta(1000,1000,true),16);
assert.equal(rankedEloDelta(1000,1000,false),-16);
assert.ok(rankedEloDelta(1000,1200,true)>16);
assert.ok(rankedEloDelta(1000,1200,false)>-16);
assert.equal(cellScore({count:0}),.3);
assert.equal(cellScore({count:1}),1);
assert.equal(cellScore({count:2}),2);
assert.equal(cellScore({count:3}),3);
assert.equal(rankedClearMultiplier(59),1);
assert.equal(rankedClearMultiplier(60),3);
assert.equal(rankedClearMultiplier(89),3);
assert.equal(rankedClearMultiplier(89.9),3);
assert.equal(rankedClearMultiplier(90),9);
const clearShare={...createMatch('ranked','firefighter'),mines:0,
  cells:createMatch('ranked','firefighter').cells.map((cell,index)=>({...cell,
    status:index<164?'revealed':'hidden',owner:index<81?'player':'rival'}))};
assert.equal(playerClearedPercent(clearShare),24,
  'Rival-owned tiles must not count toward the player clear bonus');
assert.equal(competitiveOutcome({score:15.3,rivalScore:14.8,centerFirst:'rival'},'rival'),true,
  'More points must win even when the rival opens the last tile');
assert.equal(competitiveOutcome({score:15.3,rivalScore:15.3,centerFirst:'player'},'rival'),true,
  'First center arrival breaks an exact score tie');
assert.equal(competitiveOutcome({score:15.3,rivalScore:15.3,centerFirst:'rival'},'player'),false);
for(const mode of ['ranked','2v2','event']) {
  const base = {...createMatch(mode, 'david'), initialized:true};
  const {centerStart,ownStart}=zoneProgress(base);
  const own = base.cells.filter(c => c.y >= ownStart);
  const center = base.cells.filter(c => c.y >= centerStart && c.y < ownStart);
  const required=Math.ceil(own.length*.75);
  const centerRequired=Math.ceil(center.length*.75);
  assert.equal(canEnterCompetitiveZone(base, ownStart-1), false);
  assert.equal(reveal(base, 0, ownStart-1), base);
  assert.equal(toggleFlag(base, 0, ownStart-1), base);
  const below = {...base, cells:base.cells.map(c => ({...c,
    status:own.findIndex(a => a.x===c.x && a.y===c.y) < required-1 &&
      c.y>=ownStart ? 'revealed':'hidden'}))};
  assert.equal(canEnterCompetitiveZone(below, ownStart-1), false);
  const threshold = {...below, cells:below.cells.map(c => ({...c,
    status:c.x===own[required-1].x && c.y===own[required-1].y ? 'revealed':c.status}))};
  assert.equal(zoneProgress(threshold).centerUnlocked, true);
  assert.equal(canEnterCompetitiveZone(threshold, ownStart-1), true);
  assert.equal(canEnterCompetitiveZone(threshold, 0), false);
  const almost = {...threshold, cells:threshold.cells.map(c => ({...c,
    status:center.findIndex(a => a.x===c.x && a.y===c.y) < centerRequired-1 &&
      c.y>=centerStart && c.y<ownStart ? 'revealed':c.status}))};
  assert.equal(canEnterCompetitiveZone(almost, 0), false);
  const cleared = {...almost, cells:almost.cells.map(c => ({...c,
    status:c.x===center[centerRequired-1].x && c.y===center[centerRequired-1].y ? 'revealed':c.status}))};
  assert.equal(zoneProgress(cleared).rivalUnlocked, true);
  assert.equal(canEnterCompetitiveZone(cleared, 0), true);
}
assert.equal(canEnterCompetitiveZone(createMatch('classic','david'), 7), true);
const four=activatePower(createMatch('classic','david',0,1,'medium',['reveal']), 'reveal');
assert.equal(four.initialized,true);
assert.equal(four.cells.filter(cell=>cell.status==='revealed').length,4);
assert.equal(four.used.includes('reveal'),true);
const marked=activatePower(createMatch('classic','david',0,1,'medium',['mark']), 'mark');
assert.equal(marked.initialized,true);
assert.equal(marked.cells.filter(cell=>cell.status==='flagged'&&cell.mine).length,1);
assert.equal(marked.used.includes('mark'),true);
const mines = {...createMatch('ranked','david'),initialized:true,
  cells:createMatch('ranked','david').cells.map(c=>({...c,
    mine:c.x===1&&c.y>=19}))};
const firstHit=reveal(mines,1,19);
assert.equal(firstHit.attemptsLeft,2);
assert.equal(firstHit.stunSeconds,5);
assert.equal(reveal(firstHit,1,20),firstHit);
const secondHit=reveal({...firstHit,stunSeconds:0},1,20);
assert.equal(secondHit.attemptsLeft,1);
const thirdHit=reveal({...secondHit,stunSeconds:0},1,21);
assert.equal(thirdHit.ended,true);
const ranked=createMatch('ranked','david');
const topEnd=Math.round(ranked.rows*.4);
let bot={...ranked,initialized:true,cells:ranked.cells.map(c=>({...c,
  status:c.y<topEnd&&!(c.x===0&&c.y===0)?'revealed':'hidden'}))};
const previousRandom=Math.random;
Math.random=()=>0;
try{bot=advanceBot(bot)}finally{Math.random=previousRandom}
assert.equal(bot.cells[0].status,'revealed');
assert.equal(bot.ended,false,'Bot may not win by clearing only its first zone');
const finalBot={...createMatch('ranked','firefighter'),initialized:true,
  score:22.3,rivalScore:17.1,centerFirst:'player',
  cells:createMatch('ranked','firefighter').cells.map((c,i)=>({...c,
    status:i===0?'hidden':'revealed'}))};
Math.random=()=>0;
let botFinishes;
try{botFinishes=advanceBot(finalBot)}finally{Math.random=previousRandom}
assert.equal(botFinishes.ended,true);
assert.equal(botFinishes.victory,true,'Bot finishing the last tile cannot erase a player lead');
const botOut={...createMatch('ranked','firefighter'),initialized:true,
  rivalCleared:1,botAttemptsLeft:1,
  cells:createMatch('ranked','firefighter').cells.map((cell,index)=>({...cell,
    status:index===0?'hidden':'revealed',mine:index===0}))};
Math.random=()=>0;
let exhausted;
try{exhausted=advanceBot(botOut)}finally{Math.random=previousRandom}
assert.equal(exhausted.botAttemptsLeft,0);
assert.equal(exhausted.ended,false,'Bot running out of attempts must not end the board early');
console.log('Zone gates, weighted scoring, and fair winner checks passed');
