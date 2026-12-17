/* Shared behaviour for the inner pages. Mirrors the home page so every page works the same way. */
{
  const D=document, root=D.documentElement;
  const RM=matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- tracking (same events and conversions as the home page) ---------- */
  window.dataLayer=window.dataLayer||[];
  const ev={whatsapp:'click_whatsapp',call:'click_call',maps:'click_maps',form_submit:'form_submit'};
  const conv={whatsapp:'AW-18627531186/a5EsCNDv8csdELKjprJF',call:'AW-18627531186/VW-FCLvv8csdELKjprJF',form_submit:'AW-18627531186/16XGCM6A8ssdELKjprJF'};
  D.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(!a)return;const k=a.dataset.cta;if(ev[k])window.dataLayer.push({event:ev[k]});if(conv[k]&&typeof gtag==='function')gtag('event','conversion',{send_to:conv[k]});});

  /* ---------- language: Arabic by default, English on request, remembered across pages ---------- */
  const desc=D.querySelector('meta[name=description]');
  const META={ar:{title:D.title,desc:desc?desc.content:''},en:{title:root.dataset.enTitle||D.title,desc:root.dataset.enDesc||''}};
  const keep=(el,k,v)=>{if(!(k in el.dataset))el.dataset[k]=v};
  function applyLang(l){
    const en=l==='en';
    root.lang=l; root.dir=en?'ltr':'rtl';
    D.querySelectorAll('[data-en]').forEach(el=>{keep(el,'ar',el.innerHTML);if(en)el.textContent=el.dataset.en;else el.innerHTML=el.dataset.ar});
    D.querySelectorAll('[data-en-html]').forEach(el=>{keep(el,'arHtml',el.innerHTML);el.innerHTML=en?el.dataset.enHtml:el.dataset.arHtml});
    D.querySelectorAll('[data-en-aria]').forEach(el=>{keep(el,'arAria',el.getAttribute('aria-label')||'');el.setAttribute('aria-label',en?el.dataset.enAria:el.dataset.arAria)});
    D.querySelectorAll('[data-en-alt]').forEach(el=>{keep(el,'arAlt',el.alt);el.alt=en?el.dataset.enAlt:el.dataset.arAlt});
    D.querySelectorAll('[data-en-href]').forEach(el=>{keep(el,'arHref',el.getAttribute('href'));el.setAttribute('href',en?el.dataset.enHref:el.dataset.arHref)});
    D.title=META[l].title; if(desc&&META[l].desc)desc.content=META[l].desc;
    try{localStorage.setItem('lang',l)}catch(e){}
  }
  const lb=D.getElementById('lang');
  if(lb)lb.addEventListener('click',()=>applyLang(root.lang==='en'?'ar':'en'));

  /* ---------- page menu on phones: bring the current page into view ---------- */
  const pn=D.querySelector('.pnav [aria-current]');
  if(pn){const bar=pn.parentElement;bar.scrollLeft+=pn.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-pn.offsetWidth)/2}

  /* ---------- header turns solid once you scroll ---------- */
  const hdr=D.getElementById('hdr');let solid=null;
  const setHdr=()=>{const s=scrollY>12;if(s!==solid){solid=s;hdr.classList.toggle('solid',s)}};
  addEventListener('scroll',setHdr,{passive:true});setHdr();

  /* ---------- arches: measure each line so it draws exactly once ---------- */
  D.querySelectorAll('.ring path,.deco path').forEach(p=>p.style.setProperty('--len',Math.ceil(p.getTotalLength())+2));

  /* ---------- reveal choreography ---------- */
  const REV='.band,.proof,.case,.kick,.focus,.bioband';
  const io=new IntersectionObserver(es=>{for(const x of es)if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  D.querySelectorAll(REV).forEach(el=>io.observe(el));
  const ph=D.querySelector('.phero');
  if(ph)requestAnimationFrame(()=>requestAnimationFrame(()=>ph.classList.add('in')));
  D.querySelectorAll('.chips li').forEach((li,i)=>li.style.transitionDelay=(i*.04)+'s');

  /* ---------- pause looping animations off-screen and on hidden tabs ---------- */
  const lio=new IntersectionObserver(es=>{for(const x of es)x.target.classList.toggle('idle',!x.isIntersecting)});
  D.querySelectorAll('.proof,.closer,.cmp,.phone').forEach(el=>lio.observe(el));
  D.addEventListener('visibilitychange',()=>D.body.classList.toggle('paused',D.hidden));

  /* ---------- before/after sliders: the line eases toward your finger, then rests ---------- */
  D.querySelectorAll('.cmp').forEach(cmp=>{
    const rng=cmp.querySelector('input');let want=50,shown=50,raf=null,last=0;
    function tick(now){
      const dt=Math.min(100,now-(last||now));last=now;
      shown+=(want-shown)*(1-Math.pow(1-.22,dt/16.667));
      if(Math.abs(want-shown)<.05){shown=want;raf=null;last=0}else raf=requestAnimationFrame(tick);
      cmp.style.setProperty('--p',shown.toFixed(2)+'%');
    }
    rng.addEventListener('input',()=>{want=+rng.value;cmp.classList.add('touched');if(RM.matches){shown=want;cmp.style.setProperty('--p',want+'%');return}if(raf===null)raf=requestAnimationFrame(tick)});
  });

  /* ---------- video players: nothing loads or plays until asked ---------- */
  D.querySelectorAll('.pv').forEach(b=>b.addEventListener('click',()=>{
    const v=D.getElementById(b.dataset.video);
    D.querySelectorAll('video').forEach(o=>{if(o!==v)o.pause()});
    b.closest('.phone').classList.add('playing');v.play().catch(()=>{});v.focus({preventScroll:true});
  }));

  /* ---------- questions ---------- */
  D.querySelectorAll('.qa button').forEach(b=>b.addEventListener('click',()=>{
    const q=b.parentElement,o=!q.classList.contains('open');
    q.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o));
  }));

  /* ---------- journey: the arch draws with scroll ---------- */
  const jp=D.getElementById('jdraw'),path=D.getElementById('path');
  let jPinned=false,jDraw=()=>{},jScroll=()=>{},jShown=0;
  if(jp&&path){
    const steps=[...D.querySelectorAll('.step')];
    const jlen=jp.getTotalLength();jp.style.strokeDasharray=jlen;
    const pointAtX=x=>{let lo=0,hi=jlen;for(let k=0;k<22;k++){const m=(lo+hi)/2,p=jp.getPointAtLength(m);if(p.x<x)lo=m;else hi=m}return jp.getPointAtLength(lo).y};
    const placeDots=()=>{const h=jp.ownerSVGElement.getBoundingClientRect().height;steps.forEach((s,i)=>{const pt=pointAtX((i+.08)/steps.length*1000);s.style.setProperty('--y',(pt*h/140)+'px')})};
    let jWant=0,jRaf=null,jLast=0,jOn=false,lastStep=-1;
    const jTarget=()=>{const r=path.getBoundingClientRect(),vh=innerHeight;return Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)))};
    jDraw=v=>{
      jp.style.strokeDashoffset=jlen*(1-v);
      const n=Math.min(steps.length,Math.floor(v*steps.length+.15));
      if(n!==lastStep){lastStep=n;steps.forEach((s,i)=>s.classList.toggle('on',i<n))}
    };
    const jTick=now=>{
      const dt=Math.min(100,now-(jLast||now));jLast=now;
      jShown+=(jWant-jShown)*(1-Math.pow(1-.12,dt/16.667));
      if(Math.abs(jWant-jShown)<.001){jShown=jWant;jRaf=null;jLast=0}else jRaf=requestAnimationFrame(jTick);
      jDraw(jShown);
    };
    jScroll=()=>{if(!jOn||jPinned)return;jWant=jTarget();if(jRaf===null)jRaf=requestAnimationFrame(jTick)};
    new IntersectionObserver(es=>{jOn=es[0].isIntersecting;if(jOn)jScroll()},{rootMargin:'100px'}).observe(path);
    addEventListener('scroll',jScroll,{passive:true});
    addEventListener('resize',()=>{placeDots();jScroll()},{passive:true});
    placeDots();jDraw(0);
    /* the path is drawn left to right; in RTL it is mirrored so the line grows from the right */
    const mirror=()=>{jp.ownerSVGElement.style.transform=root.dir==='rtl'?'scaleX(-1)':'none'};mirror();
    new MutationObserver(()=>{mirror();lastStep=-1;jDraw(jPinned?1:Math.max(0,jShown))}).observe(root,{attributes:true,attributeFilter:['dir']});
  }

  /* ---------- reduced motion, honored live in both directions ---------- */
  function pin(){jPinned=true;jShown=1;jDraw(1);D.querySelectorAll(REV+',.phero').forEach(el=>el.classList.add('in'))}
  function unpin(){jPinned=false;jShown=0;jDraw(0);jScroll()}
  if(RM.matches)pin();
  RM.addEventListener('change',e=>{if(e.matches)pin();else unpin()});

  /* ---------- mobile action bar steps aside over the closing call to action ---------- */
  const mbar=D.getElementById('mbar'),closer=D.querySelector('.closer');
  if(mbar&&closer)new IntersectionObserver(es=>{for(const x of es)mbar.classList.toggle('off',x.isIntersecting)},{threshold:.15}).observe(closer);

  /* ---------- start in the saved language ---------- */
  if(root.lang==='en')applyLang('en');
}
