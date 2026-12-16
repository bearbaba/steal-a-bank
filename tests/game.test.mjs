import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { createRequire } from 'node:module';

const L=createRequire(import.meta.url)('../logic.js');
const script=readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
// Drive the real update loop. Canvas and DOM stubs check calls, not pixel output.
function setup(run=1){
  const elements={}, listeners={};
  const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
  const element=id=>elements[id]??={style:{},classList:{add(){},remove(){},toggle(){}},
    getContext:()=>ctx,addEventListener(){}};
  const card={dataset:{up:'magnet'}};
  const env=createContext({
    document:{getElementById:element,querySelectorAll:q=>q==='[data-up]'?[card]:[]},
    window:{StealLogic:L},location:{search:''},URLSearchParams,performance,
    setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},
    addEventListener:(k,v)=>listeners[k]=v
  });
  const evaluate=code=>runInContext(code,env);
  evaluate(script);
  evaluate(`audioOn=false; S.run=${run}; S.mode='play'; setupHeist(L.TARGETS[S.run-1]); draw();`);
  const state=evaluate('S');
  function tick(n=1){for(let i=0;i<n;i++)env.update(1/60);}
  return {s:state,p:state.player,tick,env,element,card,evaluate,listeners};
}
test('exit line starts pursuit before a loaded player reaches the safe zone',()=>{
  const {s,p,tick,listeners}=setup();
  s.guards=[];s.keys.d=true;tick(136);
  assert.equal(s.route,'dash');
  assert.equal(s.phase,'grab');
  assert.ok(s.bag>0);
  s.keys={a:true};tick(75);
  assert.equal(s.phase,'escape');assert.ok(p.x>286);
  const before=s.escapeT;
  listeners.keydown({key:'e'});tick();
  assert.ok(s.escapeT<before);
  tick(100);assert.equal(s.mode,'bank');
});
test('north ring reveals prices, pressing E empty does not bank',()=>{
  const {s,p,tick,listeners}=setup();
  Object.assign(p,{x:330,y:150});tick();listeners.keydown({key:'e'});
  assert.equal(s.route,'intel');assert.equal(s.phase,'grab');
});
test('second patrol passes the planter and walls block sight',()=>{
  const {s,tick,env}=setup(3);
  assert.equal(env.clearLine({x:480,y:220},{x:480,y:305}),false);
  tick(260);assert.ok(s.guards[1].y>410);
});
test('guard can navigate around a blocked path during pursuit',()=>{
  const {s,p,tick,env}=setup();
  s.phase='grab';s.pickups=1;s.bag=600;s.guards.length=1;
  Object.assign(s.guards[0],{x:480,y:180});
  Object.assign(p,{x:480,y:360});env.startEscape('test');tick(210);
  assert.ok(s.tagged);assert.ok(s.bag<=300);assert.equal(p.x,480);
});
test('credits purchase leaves score unchanged and carries the upgrade forward',()=>{
  const {s,env,card}=setup();
  s.bag=1000;s.escapeT=9;env.finishEscape(false);
  const score=s.banked,balance=s.credits;
  env.pickUpgrade();card.onclick();
  assert.equal(s.banked,score);assert.equal(s.credits,balance-350);
  assert.equal(s.stats.magnet,70);assert.equal(s.run,2);
});
test('score alone cannot deliver the bank even on timeout',()=>{
  const {s,p,tick,env,element}=setup(3);
  s.banked=8000;s.phase='escape';s.bag=1000;s.escapeT=1;
  Object.assign(p,{x:136,y:520});tick();
  assert.equal(s.mode,'play');tick(65);assert.equal(s.banked,8200);
  assert.equal(s.clean,0);env.endGame();assert.equal(element('rankLetter').textContent,'B');
});
test('the pig fits, moves the building and must reach the van',()=>{
  const {s,p,tick,env,element}=setup(3);
  s.guards=[];s.phase='grab';s.weight=8;s.bag=3200;
  const pig=s.loot.find(l=>l.kind==='pig');
  assert.ok(pig.x>=600&&pig.y<400);
  Object.assign(p,{x:pig.x,y:pig.y});tick();env.draw();
  assert.equal(s.weight,14);assert.ok(s.tow);assert.equal(s.phase,'escape');
  Object.assign(p,{x:136,y:520});tick();assert.equal(s.mode,'play');
  tick(140);assert.equal(s.delivered,true);env.endGame();
  assert.match(element('rankLetter').textContent,/^[AS]$/);
});
test('help returns to the intermission menu',()=>{
  const {s,env,element}=setup();env.pickUpgrade();
  element('helpBtn').onclick();element('helpBtn').onclick();element('helpClose').onclick();
  assert.equal(s.mode,'pick');
});
test('the rolling vault protects $2,000, but only from guards',()=>{
  const {s,env}=setup(3);
  s.tow={x:750,y:235};s.phase='escape';s.bag=4000;
  env.caught(s.guards[0]);assert.equal(s.bag,3000);
  env.finishEscape(true);assert.equal(s.banked,600);assert.equal(s.delivered,false);
});
test('quick heist requires delivery but no minimum balance, replay resets state',()=>{
  const {env,element,evaluate}=setup();
  element('sprintBtn').onclick();
  const q=evaluate('S');assert.equal(q.run,3);assert.equal(q.banked,0);
  q.tow={x:136,y:520};q.bag=1800;env.finishEscape(false);element('bankBtn').onclick();
  assert.equal(element('rankLetter').textContent,'A');
  element('againBtn').onclick();assert.equal(evaluate('S.quick'),true);assert.equal(evaluate('S.banked'),0);
  env.finishEscape(true);env.endGame();assert.equal(element('rankLetter').textContent,'D');
});
test('losing focus clears held movement and help freezes the timer',()=>{
  const {listeners,s,p,tick,element}=setup();
  listeners.keydown({key:'d'});listeners.blur();const x=p.x;tick();assert.equal(p.x,x);
  s.phase='escape';s.escapeT=8;element('helpBtn').onclick();tick(60);assert.equal(s.escapeT,8);
});
test('a decoy draws pursuit but touching a guard still costs loot',()=>{
  const {s,p,tick,env}=setup();
  s.stats.decoy=true;s.phase='escape';s.escapeT=10;s.bag=1000;
  s.loot=[];env.dropDecoy();Object.assign(s.guards[0],{x:636,y:180});Object.assign(p,{x:636,y:180});
  tick();assert.equal(s.bag,500);
});
