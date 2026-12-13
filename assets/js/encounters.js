(() => {
  const {clamp,damageMarks,roll,normalizeEnemy}=window.VoyageRules;
  const fearKey='voyage-campaign-fear-v1', fearInputs=[];
  let campaignFear=0;
  try { const existing=localStorage.getItem(fearKey); if(existing!==null)campaignFear=clamp(existing,12); } catch {}
  const setFear=value=>{campaignFear=clamp(value,12);fearInputs.forEach(i=>i.value=campaignFear);try{localStorage.setItem(fearKey,String(campaignFear));}catch{}};
  window.addEventListener('storage',e=>{if(e.key===fearKey){campaignFear=clamp(e.newValue,12);fearInputs.forEach(i=>i.value=campaignFear);}});
  const btn=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
  function clock(c){
    const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
    node.setAttribute('viewBox','0 0 100 100');node.setAttribute('class','countdown-clock'+(c.value===0?' complete':''));
    node.setAttribute('role','img');node.setAttribute('aria-label',c.name+': '+c.value+' of '+c.max+' remaining');
    const make=(tag,attrs)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);node.append(e);return e;};
    const segments=c.max<=24?c.max:1, elapsed=c.max-c.value, circumference=2*Math.PI*39;
    if(segments===1){
      make('circle',{cx:50,cy:50,r:39,class:'clock-empty',fill:'none','stroke-width':15});
      if(elapsed>0)make('circle',{cx:50,cy:50,r:39,class:'clock-filled',fill:'none','stroke-width':15,'stroke-dasharray':(circumference*elapsed/c.max)+' '+circumference,transform:'rotate(-90 50 50)'});
    }else{
      const length=circumference/segments,gap=Math.min(4,length*.22);
      for(let i=0;i<segments;i++)make('circle',{cx:50,cy:50,r:39,class:i<elapsed?'clock-filled':'clock-empty',fill:'none','stroke-width':15,'stroke-dasharray':(length-gap)+' '+circumference,transform:'rotate('+(-90+i*360/segments+gap/length*180/segments)+' 50 50)'});
    }
    make('text',{x:50,y:48,class:'clock-number','text-anchor':'middle','dominant-baseline':'central'}).textContent=c.value;
    make('text',{x:50,y:66,class:'clock-max','text-anchor':'middle'}).textContent='/ '+c.max;
    return node;
  }
  function counters(container,items,save){
    const panel=el('div',null,'console-counters');
    function render(){
      panel.replaceChildren();
      for(const c of items){
        const row=el('div',null,'counter-row'),body=el('div',null,'counter-body'),name=el('input'),controls=el('div',null,'counter-controls'),sizes=el('div',null,'clock-sizes');
        name.type='text';name.value=c.name;name.setAttribute('aria-label','Clock name');name.oninput=()=>{c.name=name.value;save();row.querySelector('svg').setAttribute('aria-label',c.name+': '+c.value+' of '+c.max+' remaining');};
        for(const n of [...new Set([3,4,5,6,8,10,12,c.max])].sort((a,b)=>a-b)){
          const b=btn(String(n),()=>{const elapsed=c.max-c.value;c.max=n;c.value=clamp(n-elapsed,n);save();render();});b.setAttribute('aria-pressed',String(c.max===n));b.setAttribute('aria-label',n+' segments');sizes.append(b);
        }
        const adjust=n=>{c.value=clamp(c.value+n,c.max);save();render();};
        const minus=btn('−',()=>adjust(-1)),plus=btn('+',()=>adjust(1));minus.disabled=c.value===0;plus.disabled=c.value===c.max;minus.setAttribute('aria-label','Advance clock');plus.setAttribute('aria-label','Rewind clock');
        const remove=btn('×',()=>{items.splice(items.indexOf(c),1);save();render();});remove.setAttribute('aria-label','Remove clock');
        controls.append(minus,plus,remove);body.append(name,sizes,controls);row.append(clock(c),body);panel.append(row);
      }
      panel.append(btn('+ Add clock',()=>{items.push({name:'New clock',max:4,value:4});save();render();const names=panel.querySelectorAll('input');names[names.length-1].focus();names[names.length-1].select();}));
    }
    render();container.append(panel);
  }
  const el = (tag, text, cls) => { const node = document.createElement(tag); if (text != null) node.textContent = text; if (cls) node.className = cls; return node; };
  for (const root of document.querySelectorAll('.encounter-tracker')) {
    const source=new URLSearchParams(location.search).get('source');
    const pageKey=source&&/^\/adventures\/[a-z0-9/-]+\/$/.test(source)?source:root.dataset.page;
    const key = 'voyage-encounter-v1:' + pageKey + ':' + root.dataset.encounter;
    const groups = [...root.querySelectorAll('.tracker-group')];
    const toolbar = root.querySelector('.tracker-toolbar'), fear = root.querySelector('[data-fear]'), status = root.querySelector('[data-save-status]');
    const fresh = () => ({counters:[], groups:Object.fromEntries(groups.map(g => [g.dataset.group, Array.from({length:clamp(g.dataset.count,100)}, (_,i)=>({id:i+1,hp:0,stress:0,notes:'',removed:false}))]))});
    let state = fresh();
    try { const saved = JSON.parse(localStorage.getItem(key)); if(saved && saved.groups && typeof saved.groups === 'object') { state.counters=normalizeEnemy({id:0,counters:saved.counters},0,0).counters; for(const g of groups) {const old=saved.groups[g.dataset.group]; if(Array.isArray(old)) state.groups[g.dataset.group]=old.filter(x=>x && Number.isInteger(x.id)&&x.id>0).map(x=>normalizeEnemy(x,Number(g.dataset.hp)||0,Number(g.dataset.stress)||0));} } } catch {}
    function save(){try{localStorage.setItem(key,JSON.stringify(state));status.textContent='Saved on this device';}catch{status.textContent='Not saved — browser storage unavailable';}}
    function renderGroup(g){
      const list=g.querySelector('.tracker-instances');list.replaceChildren();
      const instances=state.groups[g.dataset.group], hpMax=Number(g.dataset.hp)||0, stressMax=Number(g.dataset.stress)||0;
      for(const x of instances){
        if(x.removed)continue;
        x.counters ||= [];
        const card=el('article',null,'enemy-instance'), name=g.dataset.name+' '+x.id;
        const head=el('div',null,'enemy-heading');head.append(el('strong',name));
        const condition=el('span',null,'enemy-status');head.append(condition);
        const refresh=()=>{const defeated=hpMax>0&&x.hp>=hpMax;card.classList.toggle('defeated',defeated);condition.textContent=defeated?'Defeated':stressMax>0&&x.stress>=stressMax?'Stress full':'';};
        card.append(head);
        const quick=el('p',null,'enemy-quick-stats');quick.textContent=[g.dataset.difficulty?'Difficulty '+g.dataset.difficulty:'',g.dataset.thresholds?'Thresholds '+g.dataset.thresholds.replace(',', ' / '):'',g.dataset.attack?'ATK '+g.dataset.attack:''].filter(Boolean).join(' · ');card.append(quick);
        const updates={};
        for(const [field,label,max] of [['hp','HP marked',hpMax],['stress','Stress marked',stressMax]]){
          const row=el('div',null,'resource-track '+field+'-track'), caption=el('span');row.append(caption);
          const minus=el('button','−'),plus=el('button','+');minus.type=plus.type='button';
          minus.setAttribute('aria-label',name+' unmark '+field);plus.setAttribute('aria-label',name+' mark '+field);
          const pips=el('div',null,'resource-pips');const buttons=[];
          for(let i=1;i<=max;i++){const b=el('button',String(i));b.type='button';b.setAttribute('aria-label',name+' '+field+' slot '+i);b.onclick=()=>{x[field]=x[field]===i?i-1:i;update();};pips.append(b);buttons.push(b);}
          function update(){caption.textContent=label+': '+x[field]+' / '+max;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i<x[field])));minus.disabled=x[field]===0;plus.disabled=x[field]>=max;refresh();save();}
          minus.onclick=()=>{x[field]=clamp(x[field]-1,max);update();};plus.onclick=()=>{x[field]=clamp(x[field]+1,max);update();};
          row.append(minus,pips,plus);card.append(row);updates[field]=update;update();
        }
        const conditions=el('div',null,'console-conditions');
        for(const field of ['vulnerable','restrained']){const label=el('label'),check=el('input');check.type='checkbox';check.checked=!!x[field];check.onchange=()=>{x[field]=check.checked;save();};label.append(check,document.createTextNode(' '+field[0].toUpperCase()+field.slice(1)));conditions.append(label);}card.append(conditions);
        const mechanics=el('div',null,'console-mechanics'), damage=el('input');damage.type='number';damage.min=0;damage.placeholder='Damage';damage.setAttribute('aria-label',name+' incoming damage');
        const thresholds=g.dataset.thresholds.split(',').map(Number), valid=thresholds.length===2&&thresholds.every(Number.isFinite)&&thresholds[0]>0&&thresholds[1]>=thresholds[0];
        const result=el('span',null,'roll-result');result.setAttribute('role','status');
        if(valid){const massive=el('label'),check=el('input');check.type='checkbox';massive.append(check,document.createTextNode(' Massive damage rule'));const apply=btn('Apply damage',()=>{const marks=damageMarks(Number(damage.value),thresholds[0],thresholds[1],check.checked);if(marks===null)return;const before=x.hp;x.hp=clamp(x.hp+marks,hpMax);updates.hp();result.textContent='Marked '+(x.hp-before)+' HP ('+marks+' before cap)';});mechanics.append(damage,apply,massive);}
        const attack=String(g.dataset.attack||'').trim();if(/^[+-]?\d+$/.test(attack))mechanics.append(btn('Roll ATK',()=>{const r=roll('1d20'+(Number(attack)>=0?'+':'')+Number(attack));result.textContent='Attack: '+r.total+' (d20 '+r.dice[0]+', modifier '+r.modifier+')';}));
        if(roll(g.dataset.damage,()=>0))mechanics.append(btn('Roll damage',()=>{const r=roll(g.dataset.damage);result.textContent='Damage: '+r.total+' ('+r.dice.join(', ')+', modifier '+r.modifier+')';}));
        mechanics.append(result);card.append(mechanics);
        const more=el('details',null,'console-extra');more.append(el('summary','Countdowns / feature uses'));counters(more,x.counters,save);card.append(more);
        const note=el('label','Notes');const input=el('input');input.type='text';input.value=x.notes;input.placeholder='Vulnerable, Restrained…';input.oninput=()=>{x.notes=input.value;save();};note.append(input);more.append(note);
        const remove=el('button','Remove');remove.type='button';remove.onclick=()=>{x.removed=true;save();renderGroup(g);};more.append(remove);refresh();list.append(card);
      }
      if(instances.some(x=>x.removed)){const restore=el('button','Restore removed enemies');restore.type='button';restore.onclick=()=>{instances.forEach(x=>x.removed=false);save();renderGroup(g);};list.append(restore);}
    }
    toolbar.hidden=false;fearInputs.push(fear);fear.value=campaignFear;fear.onchange=()=>setFear(fear.value);root.querySelector('[data-fear-down]').onclick=()=>setFear(campaignFear-1);root.querySelector('[data-fear-up]').onclick=()=>setFear(campaignFear+1);
    const shared=root.querySelector('[data-counters]');function renderShared(){shared.replaceChildren();counters(shared,state.counters,save);}renderShared();
    root.querySelector('[data-compact]').onclick=()=>{const on=root.classList.toggle('compact-console');root.querySelector('[data-compact]').setAttribute('aria-pressed',String(on));root.querySelector('[data-compact]').textContent=on?'Full view':'Compact view';};
    root.querySelector('[data-export]').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,key,state,fear:campaignFear},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=root.dataset.encounter+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
    root.querySelector('[data-import]').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(data.version!==1||data.key!==key||!data.state||!data.state.groups)throw Error('Wrong encounter or invalid file');const next=fresh();for(const g of groups){const list=data.state.groups[g.dataset.group];if(!Array.isArray(list)||list.length>1000||list.some(x=>!x||!Number.isInteger(x.id)||x.id<1)||new Set(list.map(x=>x.id)).size!==list.length)throw Error('Invalid roster');next.groups[g.dataset.group]=list.map(x=>normalizeEnemy(x,Number(g.dataset.hp)||0,Number(g.dataset.stress)||0));}next.counters=normalizeEnemy({id:0,counters:data.state.counters},0,0).counters;if(confirm('Replace this encounter progress and campaign Fear?')){state=next;setFear(data.fear);groups.forEach(renderGroup);renderShared();save();}}catch(err){alert('Import failed: '+err.message);}finally{e.target.value='';}};
    const points=groups.reduce((sum,g)=>sum+(Number(g.dataset.points)||0)*clamp(g.dataset.count,100),0);const budget=root.querySelector('[data-budget]');if(groups.length&&groups.every(g=>g.dataset.points!=='')){budget.textContent='Authored roster: '+points+' battle points';if(Number.isInteger(Number(root.dataset.partySize))&&Number(root.dataset.partySize)>0)budget.textContent+=' · baseline budget '+(3*Number(root.dataset.partySize)+2);}
    root.querySelector('[data-reset]').onclick=()=>{if(confirm('Reset all HP, Stress, conditions, countdowns, notes and enemy counts? Campaign Fear is unchanged.')){state=fresh();groups.forEach(renderGroup);renderShared();save();}};
    for(const g of groups){const add=g.querySelector('[data-add]');add.hidden=false;add.onclick=()=>{const list=state.groups[g.dataset.group];list.push({id:Math.max(0,...list.map(x=>x.id))+1,hp:0,stress:0,notes:'',removed:false});save();renderGroup(g);};renderGroup(g);}
  }
})();
