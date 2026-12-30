'use strict';
/* RIMLIGHT test suite — no dependencies.
   Runs the game's own script under a minimal canvas/DOM stub and exercises
   menus, settings, tip-off, movement, pump fake, shot, pass, call-for-pass,
   dunk, block/rebound contest, tricks, specials, gym, afterhours, box score,
   and full-game pacing to 11.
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

  // Roster integrity
  assert(CREWS.length===10, '10 crews');
  assert(CREWS.reduce((a,c)=>a+c.players.length,0)===30, '30 players');

  // All menu and overlay states draw cleanly
  for(const s of ['title','menu','pickup','afterhours','locker','settings','online']){ state=s; draw(); }

  // Core game start & crew tracking
  startGame(1,0,false,'pickup');
  assert(activeCrewA===1 && activeCrewB===0, 'active crews tracked');
  assert(tip.active, 'tip-off active in pickup');
  tip.t=0.5; tipJump();
  assert(!tip.active, 'tip-off resolved');

  // Pause -> Settings -> Back returns to Pause, and Moves screen draws cleanly
  state='pause'; draw();
  settingsReturn='pause'; state='settings'; draw();
  handleEsc();
  assert(state==='pause', 'Esc from Pause->Settings returns to Pause');
  movesReturn='pause'; state='moves'; draw();
  handleEsc();
  assert(state==='pause', 'Esc from Moves returns to Pause');
  state='play';

  // Snappy movement, Q stance, and Space dribble trick (no self-stun!)
  giveBall(user);
  user.x=420; user.y=294;
  const x0=user.x;
  keys['d']=true; keys['q']=true;
  for(let i=0;i<12;i++) update();
  assert(user.x > x0+20, 'WASD movement responsive');
  assert(user.shielding===true, 'Q shield/stance active');
  keys['d']=false; keys['q']=false;
  keys[' ']=true; update();
  assert(user.stun===0, 'dribble trick does not stun user');

  // Off-ball AI teammates must never forcibly steal/pass away user's ball
  giveBall(user);
  teamB.forEach((b,i)=>{ b.x=120; b.y=180+i*60; }); // move defenders away
  user.x=480; user.y=294;
  for(let i=0;i<180;i++){ update(); }
  assert(holder()===user, 'AI teammates do not hijack ball from user');

  // Shot resolves within 45 frames & 3-point distance matches THREE_R
  user.x=HOOP_R.x-THREE_R-10; user.y=HOOP_R.y;
  assert(isThree(user)===true, 'outside THREE_R is a 3-pointer');
  user.x=HOOP_R.x-THREE_R+15; user.y=HOOP_R.y;
  assert(isThree(user)===false, 'inside THREE_R is a 2-pointer');
  giveBall(user); shoot(user,0.95,'GREEN');
  for(let i=0;i<45;i++) update();
  assert(shot===null, 'shot resolved');

  // Pass & call-for-pass
  giveBall(user); doPass(user, teamA[1], false);
  for(let i=0;i<17;i++) update();
  assert(holder()===teamA[1], 'pass received by teammate');
  keys['f']=true; update();
  assert(passBall && passBall.to===user, 'off-ball F calls for pass');
  for(let i=0;i<16;i++) update();
  assert(holder()===user, 'called pass received by user');

  // Pump fake makes close defender bite
  giveBall(user); user.x=600; user.y=294;
  teamB[0].x=635; teamB[0].y=294; teamB[0].z=0; teamB[0].fakeBite=0; teamB[0].stun=0;
  let bit=false;
  for(let tries=0;tries<12 && !bit;tries++){ teamB[0].z=0; teamB[0].fakeBite=0; doPumpFake(user); if(teamB[0].fakeBite>0) bit=true; }
  assert(bit, 'pump fake makes close defender bite');

  // Dunk moves player to rim and resolves within 25 frames
  giveBall(user); user.x=HOOP_R.x-90; user.y=HOOP_R.y;
  doDunk(user);
  for(let i=0;i<25;i++) update();
  assert(shot===null, 'dunk resolved');
  assert(dist(user, HOOP_R)<45, 'dunk moves player to the rim');

  // Block / rebound contest jump works off-ball
  giveBall(teamB[0]); user.z=0; user.vz=0; user.stun=0;
  doContestJump();
  assert(user.vz>0, 'mouse click off-ball jumps to contest');

  // Specials cycle & fire
  const sp0=specialName;
  keys['x']=true; update();
  assert(specialName!==sp0, 'X switches special');
  giveBall(user); special=100; keys['v']=true; update();
  assert(special===0 && shot!==null, 'V fires special when meter full');
  for(let i=0;i<45;i++) update();

  // Box score & gameover draw cleanly
  state='box'; draw();
  state='gameover'; draw();

  // Open Gym starts immediately with user holding the ball
  startGame(0,1,true,'gym');
  assert(!tip.active && holder()===user, 'Open Gym starts immediately with user ball');
  for(let i=0;i<120;i++) update();
  assert(state==='play', 'Open Gym runs cleanly');

  // Afterhours progression reaches 10/10
  afterLevel=9;
  startGame(1,9,false,'afterhours');
  scoreA=11; scoreB=7; endGame();
  assert(afterLevel===10, 'Afterhours reaches 10/10 cleared');
  for(let i=0;i<600;i++) update();

  // Full-game pace simulation reaches 11 cleanly without stalling or NaN
  startGame(1,2,false,'pickup');
  tip.t=0.5; tipJump();
  let frames=0;
  for(;frames<60*180 && state==='play';frames++){
    const h=holder();
    if(h===user){
      keys['d']=user.x<700; keys['a']=user.x>730;
      if(dist(user,hoopFor('A'))<210 && frames%35===0) shoot(user,0.88,'GREEN');
    } else {
      keys['d']=keys['a']=false;
    }
    update();
    for(const p of teamA.concat(teamB)) assert(!isNaN(p.x)&&!isNaN(p.y)&&!isNaN(p.z), 'valid player coords');
  }
  keys['d']=keys['a']=false;
  assert(state==='gameover' && (scoreA>=11 || scoreB>=11), 'full game reaches 11 cleanly (stopped at '+scoreA+'-'+scoreB+' after '+(frames/60).toFixed(1)+'s)');

  console.log('RIMLIGHT test suite: ALL PASS (menus, settings, tip-off, movement, fake, shot, pass, dunk, contest, specials, gym, afterhours 10/10, box score, full game to 11 in '+(frames/60).toFixed(1)+'s)');
})();`;
eval(main + test);
