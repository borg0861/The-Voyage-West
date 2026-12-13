(() => {
  const clamp = (n, max) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));
  const el = (tag, text, cls) => { const node = document.createElement(tag); if (text != null) node.textContent = text; if (cls) node.className = cls; return node; };
  for (const root of document.querySelectorAll('.encounter-tracker')) {
    const key = 'voyage-encounter-v1:' + root.dataset.page + ':' + root.dataset.encounter;
    const groups = [...root.querySelectorAll('.tracker-group')];
    const toolbar = root.querySelector('.tracker-toolbar'), fear = root.querySelector('[data-fear]'), status = root.querySelector('[data-save-status]');
    const fresh = () => ({fear:0, groups:Object.fromEntries(groups.map(g => [g.dataset.group, Array.from({length:clamp(g.dataset.count,100)}, (_,i)=>({id:i+1,hp:0,stress:0,notes:'',removed:false}))]))});
    let state = fresh();
    try { const saved = JSON.parse(localStorage.getItem(key)); if(saved && saved.groups && typeof saved.groups === 'object') { state.fear=clamp(saved.fear,12); for(const g of groups) {const old=saved.groups[g.dataset.group]; if(Array.isArray(old)) state.groups[g.dataset.group]=old.filter(x=>x && Number.isInteger(x.id)&&x.id>0).map(x=>({id:x.id,hp:clamp(x.hp,Number(g.dataset.hp)),stress:clamp(x.stress,Number(g.dataset.stress)),notes:typeof x.notes==='string'?x.notes:'',removed:!!x.removed}));} } } catch {}
    function save(){try{localStorage.setItem(key,JSON.stringify(state));status.textContent='Saved on this device';}catch{status.textContent='Not saved — browser storage unavailable';}}
    function renderGroup(g){
      const list=g.querySelector('.tracker-instances');list.replaceChildren();
      const instances=state.groups[g.dataset.group], hpMax=Number(g.dataset.hp)||0, stressMax=Number(g.dataset.stress)||0;
      for(const x of instances){
        if(x.removed)continue;
        const card=el('article',null,'enemy-instance'), name=g.dataset.name+' '+x.id;
        const head=el('div',null,'enemy-heading');head.append(el('strong',name));
        const condition=el('span',null,'enemy-status');head.append(condition);
        const refresh=()=>{const defeated=hpMax>0&&x.hp>=hpMax;card.classList.toggle('defeated',defeated);condition.textContent=defeated?'Defeated':stressMax>0&&x.stress>=stressMax?'Stress full':'';};
        card.append(head);
        for(const [field,label,max] of [['hp','HP marked',hpMax],['stress','Stress marked',stressMax]]){
          const row=el('div',null,'resource-track'), caption=el('span');row.append(caption);
          const minus=el('button','−'),plus=el('button','+');minus.type=plus.type='button';
          minus.setAttribute('aria-label',name+' unmark '+field);plus.setAttribute('aria-label',name+' mark '+field);
          const pips=el('div',null,'resource-pips');const buttons=[];
          for(let i=1;i<=max;i++){const b=el('button',String(i));b.type='button';b.setAttribute('aria-label',name+' '+field+' slot '+i);b.onclick=()=>{x[field]=x[field]===i?i-1:i;update();};pips.append(b);buttons.push(b);}
          function update(){caption.textContent=label+': '+x[field]+' / '+max;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i<x[field])));minus.disabled=x[field]===0;plus.disabled=x[field]>=max;refresh();save();}
          minus.onclick=()=>{x[field]=clamp(x[field]-1,max);update();};plus.onclick=()=>{x[field]=clamp(x[field]+1,max);update();};
          row.append(minus,pips,plus);card.append(row);update();
        }
        const note=el('label','Conditions / notes');const input=el('input');input.type='text';input.value=x.notes;input.placeholder='Vulnerable, Restrained…';input.oninput=()=>{x.notes=input.value;save();};note.append(input);card.append(note);
        const remove=el('button','Remove');remove.type='button';remove.onclick=()=>{x.removed=true;save();renderGroup(g);};card.append(remove);refresh();list.append(card);
      }
      if(instances.some(x=>x.removed)){const restore=el('button','Restore removed enemies');restore.type='button';restore.onclick=()=>{instances.forEach(x=>x.removed=false);save();renderGroup(g);};list.append(restore);}
    }
    toolbar.hidden=false;fear.value=state.fear;fear.oninput=()=>{state.fear=clamp(fear.value,12);save();};fear.onchange=()=>{fear.value=state.fear;};
    root.querySelector('[data-reset]').onclick=()=>{if(confirm('Reset all HP, Stress, Fear, notes and enemy counts for this encounter?')){state=fresh();fear.value=0;groups.forEach(renderGroup);save();}};
    for(const g of groups){const add=g.querySelector('[data-add]');add.hidden=false;add.onclick=()=>{const list=state.groups[g.dataset.group];list.push({id:Math.max(0,...list.map(x=>x.id))+1,hp:0,stress:0,notes:'',removed:false});save();renderGroup(g);};renderGroup(g);}
  }
})();
