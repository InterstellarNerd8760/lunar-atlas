import test from 'node:test';
import assert from 'node:assert/strict';
import { movementIntent, integrateMotion, resetMotion, flightSpeedMps, transferRadius, motionReadout, MOON_RADIUS_M } from '../src/flight-motion.js';
const zero = () => ({forward:0,right:0,up:0});
const stick = {x:0,y:0};
const near = (actual, expected, tolerance=1e-9) => assert.ok(Math.abs(actual-expected)<tolerance, `${actual} != ${expected}`);

test('arrow keys and WASD map identically, with duplicate keyboard bindings not doubled', () => {
  assert.deepEqual(movementIntent(new Set(['KeyW','ArrowUp','KeyD']),stick,false),movementIntent(new Set(['ArrowUp','ArrowRight']),stick,false));
});
test('walking has no vertical intent; opposing inputs cancel and mixed diagonal input is capped', () => {
  assert.deepEqual(movementIntent(new Set(['KeyW','KeyS','Space']),stick,true),zero());
  const m=movementIntent(new Set(['KeyW','KeyD','Space']),{x:0.6,y:-0.4},false);
  near(Math.hypot(m.forward,m.right,m.up),1);
  assert.ok(m.up>0);
});
test('analog stick retains partial speed inside the unit circle', () => {
  assert.deepEqual(movementIntent(new Set(),{x:0.3,y:-0.4},false),{forward:0.4,right:0.3,up:0});
});
test('speed varies with altitude; manual fine control and boost remain bounded', () => {
  assert.equal(flightSpeedMps(0),2);
  assert.equal(flightSpeedMps(0,0.25),0.5);
  near(flightSpeedMps(100),28);
  near(flightSpeedMps(100,1,true),112);
  assert.equal(flightSpeedMps(1e9,4,true),MOON_RADIUS_M*2);
});
test('exponential motion accelerates, and releasing keys decelerates without drift after reset', () => {
  const v=zero(), intent={forward:1,right:0,up:0};
  const d=integrateMotion(v,intent,100,400,0.02);
  assert.ok(v.forward>0 && v.forward<100 && d.forward>0 && d.forward<2);
  const speed=v.forward;
  integrateMotion(v,zero(),100,400,0.02);
  assert.ok(v.forward>0 && v.forward<speed);
  resetMotion(v);
  assert.deepEqual(integrateMotion(v,zero(),100,400,0.05),zero());
});
test('integrated travel agrees at 20 and 60 Hz for constant input', () => {
  const run=(hz)=>{const v=zero();let distance=0;for(let i=0;i<hz;i++)distance+=integrateMotion(v,{forward:1,right:0,up:0},100,400,1/hz).forward;return {v,distance};};
  const a=run(20),b=run(60);near(a.v.forward,b.v.forward);near(a.distance,b.distance);
});
test('descending into a lower speed band clamps carried velocity and bounded timestep', () => {
  const v={forward:1000,right:1000,up:0};
  const d=integrateMotion(v,{forward:1,right:0,up:0},2,8,2);
  assert.ok(Math.hypot(v.forward,v.right,v.up)<=8);
  assert.ok(Math.hypot(d.forward,d.right,d.up)<=8*0.05+1e-9);
});
test('long camera transfers have exact endpoint radii and lift above close surface path', () => {
  near(transferRadius(1.001,1.002,Math.PI,0),1.001);
  near(transferRadius(1.001,1.002,Math.PI,1),1.002);
  assert.ok(transferRadius(1.001,1.002,Math.PI,0.5)>1.6);
  near(transferRadius(1.001,2,0,0.5),1.5005);
  assert.ok(transferRadius(1.001,1.001,0.0001,0.5)===1.001);
});
test('HUD uses m and km without negative altitude', () => {
  assert.equal(motionReadout(-4),'0.0 m');
  assert.equal(motionReadout(4,'/s'),'4.0 m/s');
  assert.equal(motionReadout(1250),'1.25 km');
});
