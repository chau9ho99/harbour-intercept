const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('game.js','utf8');
const html=fs.readFileSync('index.html','utf8');
function setup(){
 const elements={areaZh:{},areaEn:{}};
 const ctx=vm.createContext({$:key=>elements[key]});
 vm.runInContext(fs.readFileSync('tst-waterfront.js','utf8'),ctx);
 vm.runInContext(source.slice(source.indexOf('function shoreline(x)'),source.indexOf('for(let x=-5400;x<5400'))+
  source.slice(source.indexOf('function flightArea('),source.indexOf("const radar=$('radar')")),ctx);
 return {ctx,elements};
}
test('bilingual districts use the game coastline, terminal decks and inland boundaries',()=>{
 const {ctx}=setup();
 for(const [x,z,name] of [
  [-230,500,'維多利亞港 · Victoria Harbour'],[-690,-920,'中環 · Central'],
  [-1650,-900,'上環 · Sheung Wan'],[-1040,-2450,'山頂 · The Peak'],
  [-890,-1825,'半山區 · Mid-Levels'],[1810,-445,'灣仔 · Wan Chai'],
  [1558,-487,'灣仔 · Wan Chai'],[1370,-525,'灣仔 · Wan Chai'],
  [-1300,1054,'西九文化區 · West Kowloon Cultural District'],
  [-1360,1440,'九龍站 · Kowloon Station'],[345,975,'尖沙咀 · Tsim Sha Tsui'],
  [-200,1460,'維多利亞港 · Victoria Harbour'],[-120,1528,'中港碼頭 · China Ferry Terminal'],
  [170,1800,'中港城 · China Hong Kong City'],[-405,1895,'香港西九龍站 · Hong Kong West Kowloon Station'],
  [-255,1165,'尖沙咀 · Tsim Sha Tsui'],[-255,1090,'維多利亞港 · Victoria Harbour'],
  [1817,1850,'尖東 · Tsim Sha Tsui East'],[2378,1375,'紅磡 · Hung Hom'],
  [345,2000,'佐敦 · Jordan'],[-255,2400,'油麻地 · Yau Ma Tei']
 ])assert.equal(ctx.flightArea(x,z),name);
 for(let x=-4400;x<4400;x+=100)for(let z=-2700;z<2700;z+=150)
  assert.match(ctx.flightArea(x,z),/^[\u3400-\u9fff]+ · [A-Za-z -]+$/);
});
test('the area label suppresses boundary flicker and refreshes immediately on restart',()=>{
 const {ctx,elements}=setup();
 for(const id of Object.keys(elements))assert.ok(html.includes('id="'+id+'"'));
 ctx.updateFlightArea(-690,-920,0,true);
 ctx.updateFlightArea(-690,0,.1);
 assert.equal(elements.areaZh.textContent,'中環');
 ctx.updateFlightArea(-690,0,.3);
 assert.equal(elements.areaEn.textContent,'Victoria Harbour');
 ctx.updateFlightArea(-1650,-900,.31,true);
 assert.equal(elements.areaEn.textContent,'Sheung Wan');
});
