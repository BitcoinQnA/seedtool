'use strict';
/* Keep the original controls and models; focus mode only partitions their presentation. */
(() => {
  const ROOTS='[data-transaction-tool],[data-privacy-lab],[data-sign-lab],[data-multisig-lab],[data-lightning-lab],[data-silent-explainer],[data-tool="learn"]';
  const phone=matchMedia('(max-width: 760px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), states=new Map();
  let preference='focus';try{preference=sessionStorage.getItem('bitcoiner-mobile-view')||'focus';}catch{}
  const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text=e=>e?.textContent.replace(/\s+/g,' ').trim()||'';
  const copy={
    en:['Focus view','Full workspace','Experiment','Stage','Back','Next','First stage','All stages','View','More context','Focus on one stage. Your example stays intact.'],
    es:['Vista enfocada','Vista completa','Experimento','Etapa','Atrás','Siguiente','Primera etapa','Todas las etapas','Ver','Más contexto','Concéntrate en una etapa. Tu ejemplo se conserva.'],
    fr:['Vue ciblée','Vue complète','Expérience','Étape','Retour','Suivant','Première étape','Toutes les étapes','Voir','Plus de contexte','Une étape à la fois. Votre exemple est conservé.'],
    hi:['केंद्रित दृश्य','पूरा कार्यक्षेत्र','प्रयोग','चरण','पीछे','आगे','पहला चरण','सभी चरण','देखें','अधिक जानकारी','एक चरण पर ध्यान दें। आपका उदाहरण बना रहता है।'],
    ar:['عرض مركّز','مساحة العمل كاملة','تجربة','مرحلة','السابق','التالي','المرحلة الأولى','كل المراحل','عرض','سياق إضافي','ركّز على مرحلة واحدة. يبقى مثالك محفوظًا.'],
    'zh-Hans':['专注视图','完整工作区','实验','阶段','上一步','下一步','第一阶段','所有阶段','查看','更多背景','一次专注一个阶段，保留当前示例。']
  };
  const step=(name,parts,action='',activate='')=>({name,parts,action,activate});
  const q=(root,s)=>root.querySelector(s);
  function config(root){
    const selected=s=>q(root,s)?.getAttribute('aria-pressed')==='true';let key,nav,stages,intro,common=[];
    if(root.hasAttribute('data-transaction-tool')){
      intro='.tx-intro';nav='[data-tx-mode],[data-lab-open]';
      const advanced=root.classList.contains('tx-advanced-active'),mode=advanced?q(root,'[data-lab-open][aria-pressed=true]')?.dataset.labOpen:q(root,'[data-tx-mode][aria-pressed=true]')?.dataset.txMode;
      key='tx:'+mode;common=['.tx-actions','.tx-share-fallback','.tx-lesson-nav','.tx-announcement','.tl-share','.tl-error'];
      if(!advanced){
        stages=[step('Choose coins',['.tx-wallet','.tx-predict']),step('Set the payment',['.tx-controls','#tx-input-error','.tx-view-switch','.tx-flow','.lm-coach']),step(mode==='compare'?'Compare selections':'Review & try',['.tx-controls','#tx-input-error','.tx-flow','.tx-comparison','.tx-small-lab','.tx-run-panel','.tx-receipt','.tx-exercise','.tx-observer','.tx-history','.lm-coach'],'[data-tx-run]')];
        if(mode==='compare')stages[2].action='[data-tx-pin]';
        stages.push(step('Explore the trade-offs',['[data-spend-advisor]','.tx-bottom','.tx-history']));
      }else if(mode==='scripts')stages=[step('Build a transaction',['.tl-script-wallet','.tl-controls','.tl-script-result','.lm-coach']),step('Weight & next spend',['.tl-weight-panel','.tl-type-comparison','.tl-transfer','.tl-assumptions','.tl-facts','.lm-coach'],'[data-lab-migrate]')];
      else if(mode==='patterns')stages=[step('Choose & compare',['.tl-subnav','.tl-pattern-content','.lm-coach']),step('Understand the trade-offs',['.tl-assumptions','.tl-facts','.tl-local-note'])];
      else if(mode==='payjoin')stages=[step('Build the payment',['.tl-controls','.tl-pj-steps','.tl-perspective','.tl-pj-diagram','.lm-coach']),step('Compare the participants',['.tl-pj-accounts','.tl-pj-insight','[data-pj-evidence]','.tl-question','.tl-assumptions','.lm-coach'])];
      else stages=[step('Explore the transaction',['.tl-controls','.tl-cj-diagram','.lm-coach']),step('Test ownership stories',['.tl-mapping-result','[data-cj-matrix]','.tl-cj-accounts','.tl-link-lab','.tl-assumptions','.lm-coach'],'[data-lab-next-mapping]')];
    }else if(root.hasAttribute('data-privacy-lab')){
      intro='.ed-intro';nav='.ed-chapters [data-pl-step]';key='privacy:'+q(root,'.ed-chapters [aria-current=step]')?.dataset.plStep;common=['.ed-toolbar','.ed-share','.ed-live'];
      stages=[step('Try the experiment',['.ed-controls>section:first-child','.ed-graph','.lm-coach']),step('Examine the evidence',['.ed-findings','.ed-stats','.ed-matrix','.ed-question','.ed-compare','.ed-next','.ed-assumptions','.lm-coach'],'.ed-next button:last-child')];
    }else if(root.hasAttribute('data-sign-lab')){
      intro='.ed-intro';nav='.ed-chapters [data-bs-case]';key='sign:'+q(root,'.ed-chapters [aria-current=step]')?.dataset.bsCase;common=['.ed-toolbar','.ed-share','.ed-live'];
      const fields=[['recipient','Destination'],['amount','Amount'],['change','Change'],['fee','Fee'],['inputs','Inputs'],['signatures','Approvals']];
      stages=fields.map(([id,name])=>step(name,['.ed-invoice','[data-bs-field="'+id+'"]','.ed-inspector','.ed-proposal>.ed-segment','.ed-diff','.lm-coach'],'[data-bs-field="'+id+'"]','[data-bs-field="'+id+'"]'));
      stages.push(step('Check your review',['.ed-controls>section:not(.ed-inspector)','.ed-next','.ed-assumptions','.lm-coach'],'[data-bs-action="check"]'));
    }else if(root.hasAttribute('data-multisig-lab')){
      intro='.ms-intro';nav='.ms-nav button';key='multi:'+root.dataset.mode;common=['.ms-toolbar','.ms-share','.ms-notice','.ms-announcement'];
      const mode=root.dataset.mode;
      if(mode==='sign')stages=[step('Design the quorum',['.ms-quorum','.ms-combinations','.ms-status','.lm-coach']),step('Prepare & approve',['.ms-payment','.ms-signers','.ms-outcomes','.lm-coach'],'[data-ms-action="fund"],[data-ms-action="prepare"]'),step('Test the dependencies',['.ms-rotation','.ms-condition-drawer','.ms-outcomes','[data-evidence-panel]','.ms-assumptions','.lm-coach'])];
      else if(mode==='storage')stages=[step('Choose an item',['.ms-storage-controls','.ms-location-board','.lm-coach']),step('Edit this item',['#ms-item-editor','.ms-outcomes','.lm-coach']),step('People & failure conditions',['.ms-people-drawer','.ms-condition-drawer','.ms-outcomes','.ms-exposure','.ms-arrangements','[data-evidence-panel]','.lm-coach'])];
      else if(mode==='compare')stages=[step('Find weak dependencies',['.ms-content>label','.ms-content>section:first-of-type','.ms-condition-drawer','.lm-coach'],'[data-ms-action="scan"]'),step('Compare arrangements',['.ms-content>section:nth-of-type(2)','.ms-coalitions','.ms-assumptions','.lm-coach'],'[data-ms-action="pin"]')];
      else stages=[step(mode==='inherit'?'Rehearse recovery':mode==='report'?'Your report':'Explore the idea',['.ms-content','.ms-status','.lm-coach'],mode==='inherit'?'[data-ms-action="start-rehearsal"],[data-ms-action="run-next"],[data-ms-action="finish-rehearsal"]':mode==='learn'?'.ms-inline-actions button:last-child':'')];
    }else if(root.hasAttribute('data-lightning-lab')){
      intro='.ll-intro';nav='.ll-nav button';key='lightning:'+root.dataset.mode;common=['.ll-toolbar','.ll-share','.ll-notice','.ll-announcement'];const mode=root.dataset.mode;
      if(mode==='channel')stages=[step('Open the channel',['.ll-two-column>.ll-panel:first-child','.ll-channel-hero','.lm-coach'],'[data-ll-action="open"],[data-ll-action="confirm-funding"]'),step('Send & receive',['.ll-payment-controls','.ll-channel-hero','.ll-receipt','.lm-coach'],'[data-ll-action="channel-pay"]'),step('Inspect the outcome',['.ll-metrics','.ll-trail','.ll-quiz','.ll-next','[data-evidence-panel]','.ll-assumptions','.lm-coach'])];
      else if(mode==='close')stages=[step('Choose & advance',['.ll-close-options','.ll-close-console','.ll-timeline','.lm-coach'],'[data-ll-action="close-broadcast"],[data-ll-action="mine-next"]'),step('Trace the return',['.ll-close-console','.ll-htlc','.ll-metrics','.ll-receipt','.ll-quiz','.ll-assumptions','.lm-coach'])];
      else if(mode==='cafe')stages=[step('Run the café',['.ll-two-column','.ll-receipt','.ll-network','.lm-coach'],'[data-ll-action="serve"]'),step('Follow the accounting',['.ll-metrics','.ll-cashbook','.ll-channel-list','.ll-trail','.ll-quiz','.ll-next','.lm-coach'])];
      else stages=[step('Route the payment',['.ll-scenarios','.ll-perspective','.ll-route-controls','.ll-routes','.ll-player','.ll-live-controls','.ll-network','.ll-receipt','.lm-coach'],'[data-ll-action="begin"],[data-ll-action="step"]'),step('Inspect & adjust',['.ll-live-controls','.ll-receipt','.ll-editor','.ll-fees','.ll-channel-list','.ll-trail','.ll-quiz','.ll-next','[data-evidence-panel]','.ll-assumptions','.lm-coach'])];
    }else if(root.hasAttribute('data-silent-explainer')){
      intro=null;nav=null;key='silent';const lang=root.dataset.lang||'en',c=typeof SP_COPY!=='undefined'?SP_COPY[lang]:null;
      stages=(c?.steps||['Address','Derive','Observe','Scan']).map((name,i)=>step(name,['.sp-mini-top','.sp-switch','.sp-stage-title','.sp-canvas','.sp-quiz','.sp-disclosure','.sp-live','.lm-coach'],i===3?'[data-sp-action="scan"]':'','.sp-step-nav [data-sp-step="'+i+'"]'));
    }else{
      intro='.view__header';nav=null;key='seed';common=['.learn-seedhint--mini'];
      stages=[...root.querySelectorAll('.learn__step')].map((el,i)=>step(text(el.querySelector('h2')).split(' - ')[0],['.learn__step[data-step="'+el.dataset.step+'"]',...(i===0?['.learn-seedhint:not(.learn-seedhint--mini)']:[])]));
    }
    return {key,stages,nav,intro,common};
  }
  function clear(root){root.querySelectorAll('[data-mf-hide],.mf-path,.mf-leaf').forEach(el=>{el.removeAttribute('data-mf-hide');el.classList.remove('mf-path','mf-leaf');el.style.removeProperty('--mf-order');});root.removeAttribute('data-mf-active');}
  function prune(x){
    const {root,cfg}=x;clear(root);if(!phone.matches||preference!=='focus'||root.closest('[hidden]'))return;
    root.dataset.mfActive='';const selected=new Map(),paths=new Set();
    const add=(s,order)=>{root.querySelectorAll(s).forEach(el=>{if(!selected.has(el))selected.set(el,order);});};
    if(cfg.intro)add(cfg.intro,-30);add('.mf-header',-20);cfg.common.forEach((s,i)=>add(s,-10+i));
    cfg.stages[x.index].parts.forEach((s,i)=>add(s,10+i));add('.mf-dock',100);add('[role="status"].ed-live,[role="status"].ms-announcement,[role="status"].ll-announcement',101);
    for(const el of selected.keys()){let p=el.parentElement;while(p&&p!==root){paths.add(p);p=p.parentElement;}}
    function visit(parent){for(const el of parent.children){if(selected.has(el)){el.classList.add('mf-leaf');el.style.setProperty('--mf-order',selected.get(el));}else if(paths.has(el)){el.classList.add('mf-path');visit(el);}else el.setAttribute('data-mf-hide','');}}
    visit(root);
  }
  function ensure(x){
    if(x.header?.isConnected)return;
    const root=x.root,c=x.words,h=document.createElement('section');h.className='mf-header mf-ui';h.setAttribute('aria-label',c[0]);root.prepend(h);x.header=h;
    const dock=document.createElement('nav');dock.className='mf-dock mf-ui';dock.setAttribute('aria-label',c[3]);root.append(dock);x.dock=dock;
    const handle=e=>{const b=e.target.closest('[data-mf]');if(!b)return;const a=b.dataset.mf;
      if(a==='toggle'){preference=preference==='focus'?'full':'focus';try{sessionStorage.setItem('bitcoiner-mobile-view',preference);}catch{}for(const v of states.values())sync(v);window.LabMotion?.layout?.(root);x.header.querySelector('[data-mf="toggle"]')?.focus({preventScroll:true});}
      else if(a==='back')go(x,x.index-1);
      else if(a==='next')go(x,(x.index+1)%x.cfg.stages.length);
      else if(a==='action'){const target=root.querySelector(x.cfg.stages[x.index].action);if(target&&!target.disabled)target.click();}
    };h.addEventListener('click',handle);dock.addEventListener('click',handle);
    h.addEventListener('change',e=>{if(e.target.matches('[data-mf-stage]'))go(x,Number(e.target.value));else if(e.target.matches('[data-mf-experiment]')){const targets=[...root.querySelectorAll(x.cfg.nav)];targets[Number(e.target.value)]?.click();setTimeout(()=>{sync(x);x.header.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});},30);}});
  }
  function currentIndex(x){if(x.cfg.key==='silent')return Number(q(x.root,'.sp-step-nav [aria-current=step]')?.dataset.spStep||0);return x.index;}
  function sync(x){
    if(!x.root.isConnected)return;const cfg=config(x.root);if(!cfg.stages?.length)return;
    if(cfg.key!==x.cfg?.key)x.index=0;x.cfg=cfg;x.index=Math.max(0,Math.min(currentIndex(x),cfg.stages.length-1));ensure(x);const c=x.words,full=preference!=='focus';
    const choices=cfg.nav?[...x.root.querySelectorAll(cfg.nav)]:[];
    const html=`<div class="mf-top"><span>${E(c[0])}</span><button type="button" data-mf="toggle" aria-pressed="${!full}">${E(full?c[0]:c[1])} ${full?'↙':'↗'}</button></div><div class="mf-focus-only"><p>${E(c[10])}</p>${choices.length?`<label>${E(c[2])}<select data-mf-experiment>${choices.map((b,i)=>`<option value="${i}" ${b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-current')==='step'?'selected':''}>${E(text(b).replace(/^0?\d\s*/, '').replace(/↗$/, '').trim())}</option>`).join('')}</select></label>`:''}<div class="mf-stage-row"><label>${E(c[3])}<select data-mf-stage>${cfg.stages.map((s,i)=>`<option value="${i}" ${i===x.index?'selected':''}>${E(s.name)}</option>`).join('')}</select></label><span class="mf-progress" aria-hidden="true">${cfg.stages.map((_,i)=>`<i class="${i===x.index?'is-current':''}"></i>`).join('')}</span></div></div>`;
    if(x.header.innerHTML!==html){const active=document.activeElement,which=active?.closest('.mf-header')?(active.hasAttribute('data-mf-stage')?'[data-mf-stage]':active.hasAttribute('data-mf-experiment')?'[data-mf-experiment]':'[data-mf="toggle"]'):null;x.header.innerHTML=html;if(which)x.header.querySelector(which)?.focus({preventScroll:true});}
    const s=cfg.stages[x.index],action=s.action?q(x.root,s.action):null,enabled=action&&!action.hidden&&!action.closest('[hidden]'),label=enabled?(action.dataset.bsField?(action.querySelector('i')?'Inspected ✓':'Inspect this field'):text(action)):'';
    const dock=`<button type="button" data-mf="back" ${x.index===0?'disabled':''} aria-label="${E(c[4])}">←</button><div><span>${E(c[3])} ${x.index+1} / ${cfg.stages.length}</span><strong>${E(s.name)}</strong></div>${enabled?`<button type="button" data-mf="action" class="mf-primary" ${action.disabled?'disabled':''}>${E(label)}</button>`:''}<button type="button" data-mf="next" class="${enabled?'mf-forward':'mf-primary'}" ${cfg.stages.length===1?'disabled':''} aria-label="${E(x.index===cfg.stages.length-1?c[6]:c[5]+': '+cfg.stages[x.index+1]?.name)}">${enabled?'→':E(x.index===cfg.stages.length-1?c[6]:c[5])+' →'}</button>`;
    if(x.dock.innerHTML!==dock){const action=document.activeElement?.closest('.mf-dock')?.contains(document.activeElement)?document.activeElement.dataset.mf:null;x.dock.innerHTML=dock;if(action)x.dock.querySelector('[data-mf="'+action+'"]')?.focus({preventScroll:true});}
    x.header.classList.toggle('mf-full',full);prune(x);dockVisibility(x);
  }
  function go(x,index){
    if(index<0||index>=x.cfg.stages.length)return;
    const pause=q(x.root,'[data-ll-action="pause"]');if(pause&&!pause.disabled)pause.click();
    x.index=index;const activate=x.cfg.stages[index].activate;if(activate)q(x.root,activate)?.click();sync(x);
    window.LabMotion?.layout?.(x.root);sync(x);
    x.header.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});x.header.querySelector('[data-mf-stage]')?.focus({preventScroll:true});
  }
  function dockVisibility(x){if(!x.dock)return;const r=x.root.getBoundingClientRect(),keyboard=window.visualViewport&&innerHeight-window.visualViewport.height>150;const visible=phone.matches&&preference==='focus'&&r.top<innerHeight-130&&r.bottom>160&&!keyboard&&!x.root.closest('[hidden]');x.dock.classList.toggle('mf-dock-visible',visible);}
  let pending=false;
  function schedule(){if(pending)return;pending=true;setTimeout(()=>{pending=false;for(const [root,x] of states){if(!root.isConnected)states.delete(root);else sync(x);}discover();},0);}
  function discover(){document.querySelectorAll(ROOTS).forEach(root=>{if(states.has(root)||!root.querySelector('button'))return;const x={root,index:0,words:copy[root.dataset.lang]||copy.en};states.set(root,x);sync(x);});}
  const observer=new MutationObserver(ms=>{if(ms.some(m=>!m.target.closest?.('.mf-ui,.lm-coach,.lm-notice')&&(m.type==='attributes'||[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&!n.matches('.mf-ui,.lm-flow-overlay')))))schedule();});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});discover();
  document.addEventListener('input',schedule);document.addEventListener('change',schedule);
  document.addEventListener('click',e=>{const el=e.target.closest('button'),root=el?.closest(ROOTS),x=states.get(root);if(!x||preference!=='focus'||!phone.matches)return;
    if(el.hasAttribute('data-adopt-plan')||el.hasAttribute('data-inspect-plan')||el.hasAttribute('data-pl-finding')||el.hasAttribute('data-pl-cell')){x.index=el.hasAttribute('data-adopt-plan')?1:0;setTimeout(()=>{sync(x);x.header.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});},0);}
    else if(el.hasAttribute('data-ms-select-item')){x.index=1;setTimeout(()=>{sync(x);x.header.scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});},0);}
    else if(el.hasAttribute('data-bs-field')){const i=x.cfg.stages.findIndex(s=>s.activate==='[data-bs-field="'+el.dataset.bsField+'"]');if(i>=0)x.index=i;}
    schedule();
  },true);
  phone.addEventListener?.('change',()=>{for(const x of states.values()){sync(x);window.LabMotion?.layout?.(x.root);}});
  window.addEventListener('scroll',()=>{for(const x of states.values())dockVisibility(x);},{passive:true});window.addEventListener('resize',()=>{for(const x of states.values())dockVisibility(x);});window.visualViewport?.addEventListener('resize',()=>{for(const x of states.values())dockVisibility(x);});
  window.MobileFocus={reveal(root,selector){const x=states.get(root);if(!x||preference!=='focus'||!phone.matches)return;const el=q(root,selector);if(!el||!el.closest('[data-mf-hide]'))return;const i=x.cfg.stages.findIndex(s=>s.parts.some(sel=>[...root.querySelectorAll(sel)].some(n=>n===el||n.contains(el))));if(i>=0){x.index=i;sync(x);}}};
})();
