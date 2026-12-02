const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('game.js','utf8');
test('Mid-Levels shafts fit their lots and leave visible gaps above the podium',()=>{
 const boxes=[];
 const world={box:(x,y,z,w,h,d,c,mat)=>boxes.push({x,y,z,w,h,d,mat}),quad(){}};
 const ctx=vm.createContext({world,CONCRETE:[],bounds(){},shopSign(){},urbanStats:{residential:0,detailed:0},cityDetail:{frontages:0}});
 vm.runInContext(source.slice(source.indexOf('function midLevelsParcel'),source.indexOf('for(let side of [-1,1])for(let row=0;row<10')),ctx);
 const heights=new Set();
 for(let row=3;row<=7;row++)for(let col=20;col<36;col++){
  boxes.length=0;ctx.midLevelsParcel(0,0,110,120,row,col);
  const deckTop=boxes[0].y+boxes[0].h+.28;
  const shafts=boxes.filter(b=>b.mat[3]===7&&b.y===deckTop&&b.d>20&&b.w>10);
  assert.ok(shafts.length===2||shafts.length===3);
  for(const [i,b] of shafts.entries()){
   assert.ok(Math.abs(b.x)+b.w/2<55 && Math.abs(b.z)+b.d/2<60);
   if(i)assert.ok(shafts[i-1].x+shafts[i-1].w/2<b.x-b.w/2);
   heights.add(b.y+b.h);
  }
 }
 assert.ok(heights.size>20);
});
