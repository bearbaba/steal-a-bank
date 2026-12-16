import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHeist} from '../studio/RollingVault.js';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('standalone export is in sync with browser source',()=>{
  execFileSync(process.execPath,[fileURLToPath(new URL('../studio/extract.mjs',import.meta.url)),'--check']);
});
test('standalone instances are independent and translate inputs to motion',()=>{
  const a=createHeist(),b=createHeist();a.start();b.start(false,'gem');
  a.step(.25,{d:true});assert.equal(a.state.phase,'grab');assert.equal(b.state.phase,'scout');
  assert.equal(a.walls.length+1,b.walls.length);
});
test('standalone finale emits sound, delivers and resets',()=>{
  const events=[],h=createHeist((type,v)=>events.push([type,v]));
  const s=h.start();s.guards=[];h.step(.25,{d:true});
  const pig=s.loot.find(l=>l.kind==='pig');
  Object.assign(s.player,{x:pig.x,y:pig.y});h.step(.05);
  assert.ok(s.tow);assert.ok(events.some(([t,v])=>t==='sound'&&v==='pig'));
  Object.assign(s.player,h.van);
  for(let i=0;i<12;i++)h.step(.25);
  assert.ok(s.won);assert.equal(h.next(),false);
  assert.equal(h.start().banked,0);
});
test('campaign spending, final target and timeout work without DOM',()=>{
  const h=createHeist(),s=h.start(false);s.guards=[];s.phase='escape';s.escapeT=10;s.bag=1200;
  Object.assign(s.player,h.van);h.step(.05);const bank=s.banked;
  assert.equal(h.next('invalid'),false);assert.equal(h.next('sneakers','gem'),true);
  assert.equal(s.banked,bank);assert.equal(s.guards.length,3);
  s.phase='escape';s.escapeT=.01;h.step(.1);assert.ok(h.next());assert.equal(s.guards.length,4);
  s.phase='escape';s.escapeT=.01;s.banked=10000;h.step(.1);assert.equal(s.won,false);
});
