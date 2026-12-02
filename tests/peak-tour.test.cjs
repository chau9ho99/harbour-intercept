const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync('game.js','utf8');
const html=fs.readFileSync('index.html','utf8');

test('tour controls keep the uphill tram, stops, pause and replay in sync',()=>{
 const elements=new Map();
 const $=id=>{
  assert.ok(html.includes('id="'+id+'"'),id);
  if(!elements.has(id))elements.set(id,{hidden:true});
  return elements.get(id);
 };
 const ctx=vm.createContext({$,studyView:0,document:{hidden:false},environmentTime:()=>42,
  clamp:(n,a,b)=>Math.max(a,Math.min(b,n))});
 $('study').onclick=()=>{};
 vm.runInContext(source.slice(source.indexOf('const tourStops='),source.indexOf("$('studyToggle').onclick")),ctx);
 $('tourStart').onclick();
 assert.equal(ctx.studyView,66);assert.equal(ctx.peakTramTime(),114);
 ctx.tickPeakTour(14);assert.equal(ctx.peakTramTime(),161);
 $('tourPause').onclick();ctx.tickPeakTour(5);assert.equal(ctx.peakTramTime(),161);
 $('tourNext').onclick();assert.equal(ctx.studyView,64);
 $('tourPrev').onclick();ctx.tickPeakTour(10);assert.equal(ctx.peakTramTime(),114);
 $('tourPause').onclick();ctx.document.hidden=true;ctx.tickPeakTour(1);assert.equal(ctx.peakTramTime(),114);
 ctx.document.hidden=false;ctx.tickPeakTour(28);assert.equal(ctx.studyView,64);
 ctx.tickPeakTour(10);assert.equal(ctx.studyView,65);
 ctx.tickPeakTour(12);assert.equal($('tourPause').textContent,'重播導覽');
 $('tourPause').onclick();assert.equal(ctx.studyView,66);assert.equal(ctx.peakTramTime(),114);
 ctx.leavePeakTour();assert.equal(ctx.peakTramTime(),42);assert.ok($('tourControls').hidden);
});
