// Free-roam practice controller. No opponent, AI, damage, or rounds.
const lengths={Light:.30,Heavy:.49,Kick:.55,Dodge:.36};
export function createSoloPractice(player,data=document.getElementById('game').dataset){
 const state={active:false,health:100,guard:false,attackType:null,attackTime:0,stagger:0,attacksStarted:0,message:'FREE PRACTICE',messageTimer:0};
 function queue(type){
  if(!state.active)return false;
  if(type==='GuardOn'||type==='GuardOff'){state.guard=type==='GuardOn';return true;}
  if(!lengths[type]||state.attackType)return false;
  state.attackType=type;state.attackTime=lengths[type];state.attacksStarted++;
  return true;
 }
 function reset(active){state.active=active;state.attackType=null;state.attackTime=0;state.guard=false;state.message='FREE PRACTICE';state.messageTimer=0;}
 function tick(dt,active){
  if(!active||!state.active)return null;
  if(state.attackType){state.attackTime=Math.max(0,state.attackTime-dt);if(!state.attackTime)state.attackType=null;}
  state.messageTimer=Math.max(0,state.messageTimer-dt);
  Object.assign(data,{combatPlayerPosition:player.position.x.toFixed(2)+','+player.position.z.toFixed(2),combatAttacksStarted:String(state.attacksStarted),combatHealth:'100',combatAttack:state.attackType||'none',opponentCount:'0',mode:'solo-practice'});
  return state.attackType||(state.guard?'Guard':null);
 }
 return {state,fighter:null,queue,tick,begin:()=>reset(true),pause:()=>reset(false)};
}
