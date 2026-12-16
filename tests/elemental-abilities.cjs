const assert=require('node:assert/strict');
const fs=require('node:fs');
const s=fs.readFileSync('scripts/clip-arena.js','utf8');
const {newAbilityState,spendAbility,stepAbilities}=new Function(s.replaceAll('export const','const').replaceAll('export function','function')+';return {newAbilityState,spendAbility,stepAbilities}')();
const a=newAbilityState();assert.equal(spendAbility(a,'burst'),true);assert.equal(a.energy,76);assert.equal(spendAbility(a,'burst'),false);stepAbilities(a,3);assert.equal(a.energy,100);assert.equal(spendAbility(a,'burst'),true);a.energy=1;assert.equal(spendAbility(a,'dash'),false);assert.equal(spendAbility(a,'unknown'),false);console.log('Elemental cooldown and energy tests passed');