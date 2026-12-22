'use strict';
(() => {
  const root=document.querySelector('[data-tool="learn"]');if(!root)return;
  const steps=[...root.querySelectorAll('.learn__step')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const labels=['Randomness','Checksum','Words','Seed bytes','Master key','Child keys','Public key','Address','Whole chain'];
  const notes=['Start with random bits. The next step adds a small error-detection checksum.','The checksum helps detect mistakes. It is not encryption or a guarantee that every typo is caught.','The bits are represented as words. The words and optional passphrase are then used to derive seed bytes.','The mnemonic and passphrase determine the seed bytes. A different passphrase derives a different wallet.','The seed produces a master private key and chain code, the starting point for a hierarchy of keys.','A derivation path selects a particular child key. Different paths can lead to different accounts and addresses.','Elliptic-curve multiplication derives a public key from the private key. This is not a reversible conversion.','Address encoding depends on the script type. Use the explanations below to follow the specific example.','Review the chain from entropy to address. A recovery phrase is not an address, and an address does not reveal its private key.'];
  let active=0;
  const rail=document.createElement('nav');rail.className='seed-coach';rail.setAttribute('aria-label','Follow the seed derivation');
  const title=document.createElement('span');title.className='seed-coach__eyebrow';title.textContent='FOLLOW THE DERIVATION';rail.append(title);
  const list=document.createElement('div');list.className='seed-coach__stages';rail.append(list);
  const note=document.createElement('p');note.setAttribute('role','status');rail.append(note);
  const boundary=document.createElement('small');boundary.textContent='Concept navigation only. These controls do not generate, copy or change your seed.';rail.append(boundary);
  steps.forEach((el,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0')+' / '+(labels[i]||'Next stage');b.onclick=()=>select(i,true);list.append(b);
    const next=document.createElement('button');next.type='button';next.className='seed-coach__next';next.textContent=i<steps.length-1?'Follow to '+labels[i+1]+' →':'Back to the derivation map ↑';next.onclick=()=>{if(i<steps.length-1)select(i+1,true);else{rail.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});list.firstElementChild.focus({preventScroll:true});}};el.querySelector('.learn__body').append(next);
  });
  root.querySelector('.learn').before(rail);
  function select(i,scroll=false){active=i;steps.forEach((el,j)=>el.classList.toggle('seed-coach__active',j===i));[...list.children].forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'));note.textContent=notes[i]||'';if(scroll){steps[i].scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});const h=steps[i].querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});if(!reduced.matches)steps[i].querySelector('.learn__num')?.animate?.([{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:650});}}
  select(active);
})();
