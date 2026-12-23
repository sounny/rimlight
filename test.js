'use strict';
/* RIMLIGHT smoke test — no dependencies.
   Runs the game's own script under a minimal canvas/DOM stub and exercises
   the core loop: menus draw, tip-off, a shot, a pass, a dunk, box score.
   Run: node test.js */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = scripts[scripts.length - 1];

const grad = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => (k === 'createRadialGradient' || k === 'createLinearGradient') ? () => grad : function () {},
  set: () => true
});
const canvas = { getContext: () => ctxStub, style: {}, addEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }) };
const store = {};
global.window = global;
global.innerWidth = 1200; global.innerHeight = 700;
global.document = { getElementById: () => canvas };
global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
global.addEventListener = () => {};
global.requestAnimationFrame = () => {};

const test = `
;(function(){
  const assert=(c,m)=>{ if(!c) throw new Error('FAIL: '+m); };
  assert(CREWS.length===10, '10 crews');
  assert(CREWS.reduce((a,c)=>a+c.players.length,0)===30, '30 players');
  for(const s of ['menu','pickup','locker','settings','online']){ state=s; draw(); }
  startGame(1,0,false,'pickup');
  assert(tip.active, 'tip-off active');
  tip.t=0.5; tipJump();
  giveBall(user); shoot(user,0.95);
  for(let i=0;i<45;i++) update();
  assert(shot===null, 'shot resolved');
  giveBall(user); doPass(user, teamA[1], false);
  for(let i=0;i<17;i++) update();
  assert(holder()===teamA[1], 'pass received by teammate');
  giveBall(user); doDunk(user);
  for(let i=0;i<25;i++) update();
  assert(shot===null, 'dunk resolved');
  state='box'; draw();
  startGame(0,1,true,'gym');
  for(let i=0;i<120;i++) update();
  startGame(1,2,false,'afterhours');
  for(let i=0;i<600;i++) update();
  console.log('RIMLIGHT smoke test: ALL PASS (menus, tip-off, shot, pass, dunk, gym, afterhours, box score)');
})();`;
eval(main + test);
