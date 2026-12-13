/* Stable presentation layer; edit portfolio.json to update content. */
(async function(){
  const $=(selector)=>document.querySelector(selector);
  const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url=(v)=>{try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?esc(v):'#'}catch{return '#'}};
  const txt=(selector,value)=>{const node=$(selector);if(node&&typeof value==='string')node.textContent=value};
  const setAttr=(selector,key,value)=>{const n=$(selector);if(n&&value)n.setAttribute(key,value)};
  const link=(href,label,cls='')=>href?'<a class="'+cls+'" href="'+url(href)+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>':'';
  try{
    const response=await fetch('portfolio.json',{cache:'no-cache'});if(!response.ok)throw Error('Content unavailable');
    const d=await response.json();
    if(!Array.isArray(d.projects)||!d.projects.length||!d.profile||!Array.isArray(d.capabilities)||!Array.isArray(d.experience))throw Error('Invalid content');
    const ids=new Set();for(const p of d.projects){if(!p.id||!/^[a-zA-Z0-9_-]+$/.test(p.id)||ids.has(p.id)||!p.title||!p.category)throw Error('Invalid project ID or title');ids.add(p.id)}
    const projects=d.projects.filter(p=>p.published!==false);
    if(!projects.length)throw Error('No published projects');
    const p=d.profile;
    txt('.available',p.availability);txt('.hero .intro',p.intro);txt('.hero-location',p.location);txt('.board-top strong',p.name);txt('.board-top small',p.role);
    setAttr('.board-top img','src',p.portrait);setAttr('.board-top img','alt',p.name);
    txt('.about-left h3',p.aboutTitle);setAttr('.about-left img','src',p.aboutPhoto);setAttr('.about-left img','alt',p.name);
    if(Array.isArray(p.about)){$('.about-left').querySelectorAll('p').forEach(n=>n.remove());p.about.forEach(t=>{const n=document.createElement('p');n.textContent=t;$('.about-left').append(n)})}
    txt('.contact p',p.contact);
    document.querySelectorAll('a[href="assets/resume.pdf"]').forEach(a=>a.href=p.resume||'assets/resume.pdf');
    document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{if(p.email)a.href='mailto:'+p.email});
    document.querySelectorAll('a[href*="linkedin.com/in/"]').forEach(a=>{if(p.linkedin)a.href=p.linkedin});
    const stats=[{value:String(projects.length).padStart(2,'0'),label:'Published case studies'},...(d.proof||[]).slice(0,3)];$('.proof').innerHTML=stats.map(x=>'<div><strong>'+esc(x.value)+'</strong><span>'+esc(x.label)+'</span></div>').join('');
    const ordered=[...projects].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
    function card(p,i){
      const image=p.image?'<a class="image-link" href="'+url(p.image)+'" target="_blank" rel="noopener"><img src="'+url(p.image)+'" alt="'+esc(p.imageAlt||p.title)+'" loading="'+(i===0?'eager':'lazy')+'"></a><div class="visual-caption"><span>'+esc(p.imageCaption||'Original analysis output')+'</span>'+link(p.image,'Full image')+'</div>':'<div class="image-link text-cover"><span>'+esc(p.category)+'</span><strong>'+esc(p.title)+'</strong><small>'+esc(p.domain||'Selected work')+'</small></div>';
      const metric=p.metric?'<div class="metric"><strong>'+esc(p.metric)+'</strong><span>'+esc(p.metricLabel||'')+'</span></div>':'';
      const evidence=(p.outputs||[]).map(o=>link(o.url,o.label||'Evidence')).join('');
      const original=p.originalEvidence?'<figure class="original-evidence"><a href="'+url(p.originalEvidence.url)+'" target="_blank" rel="noopener"><img src="'+url(p.originalEvidence.url)+'" alt="'+esc(p.originalEvidence.label)+'" loading="lazy"></a><figcaption>'+esc(p.originalEvidence.label)+' · Original project output</figcaption></figure>':'';
      return '<article class="case '+(p.featured?'flagship':'')+'" id="'+esc(p.id)+'" data-tool="'+esc(p.category)+'"><div class="case-visual"><div class="case-index"><span>CASE '+String(i+1).padStart(2,'0')+'</span><span>'+esc(p.category.toUpperCase())+(p.featured?' / FEATURED':'')+'</span></div>'+image+'</div><div class="case-body"><p class="kicker">'+esc([p.kind,p.domain].filter(Boolean).join(' · '))+'</p><h3>'+esc(p.title)+'</h3><p class="question">'+esc(p.question)+'</p>'+metric+'<p class="finding">'+esc(p.finding)+'</p>'+(p.recommendation?'<div class="decision"><span>RECOMMENDED ACTION</span><p>'+esc(p.recommendation)+'</p></div>':'')+(p.method||evidence?'<details><summary>Methodology &amp; evidence</summary><p>'+esc(p.method)+'</p><div class="gallery">'+evidence+'</div>'+original+'</details>':'')+'<div class="case-footer"><small>'+esc((p.tools||[]).join(' / '))+'</small><div class="case-links">'+link(p.demo,'Live demo','pill primary')+link(p.repository,'Source & README','pill')+link(p.writeup,p.writeupLabel||'Case study','pill')+'</div></div></div></article>';
    }
    $('.case-grid').innerHTML=ordered.map(card).join('');
    const categories=['All',...new Set(ordered.map(p=>p.category))];$('.filters').innerHTML=categories.map((c,i)=>'<button type="button" data-filter="'+esc(c)+'" aria-pressed="'+(i===0)+'">'+esc(c)+'</button>').join('');
    function filter(category){let count=0;document.querySelectorAll('.case[data-tool]').forEach(c=>{c.hidden=category!=='All'&&c.dataset.tool!==category;if(!c.hidden)count++});document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));txt('#filter-status','Showing '+count+' '+(category==='All'?'published':category)+' case '+(count===1?'study':'studies'))}
    $('.filters').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(b)filter(b.dataset.filter)});filter('All');
    const labLink=$('#lab-project-link');if(labLink){if(ids.has('case-04')&&projects.some(x=>x.id==='case-04'))labLink.addEventListener('click',()=>filter('All'));else labLink.hidden=true}
    const research=$('.research');if(d.research&&d.research.title){txt('.research h3',d.research.title);txt('.research > div:first-child p',d.research.description);txt('.research-status strong',d.research.phase);txt('.research-status p',d.research.note)}else research.hidden=true;
    $('.capabilities').innerHTML=d.capabilities.map((c,i)=>'<article class="capability"><div class="number">'+String(i+1).padStart(2,'0')+' / TOOLKIT</div><h3>'+esc(c.name)+'</h3><p>'+esc(c.description)+'</p></article>').join('');
    $('.timeline').innerHTML=d.experience.map(e=>'<article><time>'+esc(e.period)+'</time><h3>'+esc(e.title)+'</h3><p>'+esc(e.description)+'</p></article>').join('');
    txt('.validation',d.dataNote||'');if(!d.dataNote)$('.validation').hidden=true;
    document.documentElement.dataset.content='loaded';
  }catch(error){console.warn('Portfolio content could not load; using embedded fallback.',error)}
})();
