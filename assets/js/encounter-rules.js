(function(root){
  const clamp=(n,max)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
  function damageMarks(damage,major,severe,massive=false){
    if(!Number.isFinite(damage)||damage<=0)return 0;
    if(!Number.isFinite(major)||!Number.isFinite(severe)||major<=0||severe<major)return null;
    return massive&&damage>=2*severe?4:damage>=severe?3:damage>=major?2:1;
  }
  function roll(expression,rng=Math.random){
    const match=String(expression).trim().match(/^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i);
    if(!match)return null;
    const count=Number(match[1]),sides=Number(match[2]),modifier=(match[3]==='-'?-1:1)*Number(match[4]||0);
    if(count<1||count>100||sides<2||sides>1000||modifier>10000||modifier< -10000)return null;
    const dice=Array.from({length:count},()=>1+Math.floor(rng()*sides));
    return {dice,modifier,total:dice.reduce((a,b)=>a+b,modifier)};
  }
  function normalizeEnemy(x,hp,stress){
    return {id:x.id,hp:clamp(x.hp,hp),stress:clamp(x.stress,stress),notes:typeof x.notes==='string'?x.notes:'',removed:!!x.removed,vulnerable:!!x.vulnerable,restrained:!!x.restrained,counters:Array.isArray(x.counters)?x.counters.filter(c=>c&&typeof c.name==='string'&&Number.isInteger(c.max)&&c.max>=1&&c.max<=999).map(c=>({name:c.name,max:c.max,value:clamp(c.value,c.max)})):[]};
  }
  const api={clamp,damageMarks,roll,normalizeEnemy};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VoyageRules=api;
})(typeof globalThis!=='undefined'?globalThis:this);
