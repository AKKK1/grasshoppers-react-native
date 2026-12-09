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

const {createMatch, zoneProgress, canEnterCompetitiveZone, reveal, toggleFlag, activatePower} =
  require('../src/game/engine.ts');
const {rankedEloDelta}=require('../src/game/rating.ts');
assert.equal(rankedEloDelta(1000,1000,true),16);
assert.equal(rankedEloDelta(1000,1000,false),-16);
assert.ok(rankedEloDelta(1000,1200,true)>16);
assert.ok(rankedEloDelta(1000,1200,false)>-16);
for(const mode of ['ranked','2v2']) {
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
console.log('Zone gates: ranked, 2v2 and classic passed');
