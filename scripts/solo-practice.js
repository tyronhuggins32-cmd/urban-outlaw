// Solo game animation controller: no opponent, damage, or round system.
import {PUNCHES,GUARDS,CLIP_TIMES} from './practice-animations.js?v=1';
export function createSoloPractice(player,data=document.getElementById('game').dataset){
 const state={active:false,health:100,guard:false,guardStyle:GUARDS[0],attackType:null,attackTime:0,stagger:0,attacksStarted:0,message:'FREE PRACTICE',messageTimer:0};
 let nextPunch=0,nextHeavy=0,nextGuard=0,buffered=null;
 function start(type){
  const name=type==='Light'?PUNCHES[nextPunch++%PUNCHES.length]:type==='Heavy'?PUNCHES[4+(nextHeavy++%2)]:type;
  if(!CLIP_TIMES[name])return false;
  state.attackType=name;state.attackTime=CLIP_TIMES[name];state.attacksStarted++;
  return true;
 }
 function queue(type){
  if(!state.active)return false;
  if(type==='GuardOn'||type==='GuardOff'){
   const held=type==='GuardOn';
   if(held&&!state.guard)state.guardStyle=GUARDS[nextGuard++%GUARDS.length];
   state.guard=held;return true;
  }
  if(!['Light','Heavy','Kick','Dodge'].includes(type))return false;
  if(state.attackType){
   if(!['Light','Heavy'].includes(type)||buffered)return false;
   buffered=type;return true;
  }
  return start(type);
 }
 function reset(active){
  state.active=active;state.attackType=null;state.attackTime=0;state.guard=false;
  state.message='FREE PRACTICE';state.messageTimer=0;buffered=null;
  nextPunch=0;nextHeavy=0;nextGuard=0;
 }
 function tick(dt,active){
  if(!active||!state.active)return null;
  if(state.attackType){
   state.attackTime=Math.max(0,state.attackTime-dt);
   if(!state.attackTime){
    state.attackType=null;
    if(buffered){const next=buffered;buffered=null;start(next);}
   }
  }
  state.messageTimer=Math.max(0,state.messageTimer-dt);
  Object.assign(data,{combatPlayerPosition:player.position.x.toFixed(2)+','+player.position.z.toFixed(2),combatAttacksStarted:String(state.attacksStarted),combatHealth:'100',combatAttack:state.attackType||'none',guardStyle:state.guard?state.guardStyle:'none',punchBuffered:String(!!buffered),opponentCount:'0',mode:'solo-practice'});
  return state.attackType||(state.guard?state.guardStyle:null);
 }
 return {state,fighter:null,queue,tick,begin:()=>reset(true),pause:()=>reset(false)};
}
