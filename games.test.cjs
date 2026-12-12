const assert=require('node:assert/strict');
const rules=require('./games-core.js');
assert.equal(rules.winner(['X','X','X',null,null,null,null,null,null]),'X');
assert.equal(rules.winner(['O','X','X','O',null,'X','O',null,null]),'O');
assert.equal(rules.winner(['X','O','X','X','O','O','O','X','X']),'draw');
assert.equal(rules.winner(Array(9).fill(null)),null);
for(const [kind,moves] of [['rps',['rock','paper','scissors']],['swg',['snake','water','gun']]]){
  for(const a of moves){assert.equal(rules.duel(a,a,kind),'draw');for(const b of moves.filter(b=>b!==a)){assert.notEqual(rules.duel(a,b,kind),rules.duel(b,a,kind));}}
}
assert.deepEqual(rules.neighbors(0,0,5,5),[[0,1],[1,0]]);
for(let r=0;r<5;r++)for(let c=0;c<5;c++)for(const [a,b] of rules.neighbors(r,c,5,5))assert.ok(rules.neighbors(a,b,5,5).some(([x,y])=>x===r&&y===c));
const grid=[[0,0,0,null],[null,1,null,null],[null,1,null,null],[null,null,null,null]];
assert.equal(rules.pop(grid,0,1),5,'Pops three matching bubbles and drops the unattached pair');
assert.ok(grid.flat().every(v=>v===null));
const pair=[[0,0,null],[1,null,null],[null,null,null]];
assert.equal(rules.pop(pair,0,0),0,'Two bubbles do not pop');
assert.equal(pair[0][0],0);
const anchored=[[0,0,0,2],[null,null,2,null],[null,null,null,null]];
assert.equal(rules.pop(anchored,0,0),3);
assert.equal(anchored[0][3],2,'Other bubbles attached to the ceiling remain');
console.log('Passed: Tic-Tac-Toe outcomes, both duel games, hex-grid adjacency, bubble matching and detached bubbles.');
