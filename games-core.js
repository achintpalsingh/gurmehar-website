(function(root) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const rules = {
    winner(board) { for (const line of wins) if (board[line[0]] && line.every(i=>board[i]===board[line[0]])) return board[line[0]]; return board.every(Boolean) ? 'draw' : null; },
    duel(a,b,kind) { if(a===b)return 'draw'; const beats = kind==='swg' ? {snake:'water',water:'gun',gun:'snake'} : {rock:'scissors',paper:'rock',scissors:'paper'}; return beats[a]===b?'win':'lose'; },
    neighbors(r,c,rows,cols) { const offsets = r%2 ? [[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]] : [[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]]; return offsets.map(([a,b])=>[r+a,c+b]).filter(([a,b])=>a>=0&&a<rows&&b>=0&&b<cols); },
    cluster(grid,r,c,same=true) { if(grid[r]?.[c]==null)return []; const color=grid[r][c], seen=new Set(), queue=[[r,c]], out=[]; while(queue.length){const [a,b]=queue.pop(),key=a+','+b;if(seen.has(key))continue;seen.add(key);if(grid[a]?.[b]==null || (same&&grid[a][b]!==color))continue;out.push([a,b]);queue.push(...rules.neighbors(a,b,grid.length,grid[0].length));}return out; },
    pop(grid,r,c) { const match=rules.cluster(grid,r,c);if(match.length<3)return 0;match.forEach(([a,b])=>grid[a][b]=null);const anchored=new Set();grid[0].forEach((v,c)=>{if(v!=null)rules.cluster(grid,0,c,false).forEach(([a,b])=>anchored.add(a+','+b));});let count=match.length;grid.forEach((row,a)=>row.forEach((v,b)=>{if(v!=null&&!anchored.has(a+','+b)){grid[a][b]=null;count++;}}));return count; }
  }; root.GameRules=rules; if(typeof module!=='undefined')module.exports=rules;
})(typeof window!=='undefined'?window:globalThis);
