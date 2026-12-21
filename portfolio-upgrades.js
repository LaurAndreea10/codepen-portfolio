(() => {
  'use strict';
  const ro = () => document.documentElement.lang !== 'en';
  const copy = {
    ro:{search:'Caută proiecte',placeholder:'Nume, tehnologie sau rezultat…',category:'Categorie',status:'Status',all:'Toate',live:'Live',caseStudy:'Studiu de caz',soon:'În plan',recent:'Recente & jocuri',studio:'Studio',results:n=>n===1?'1 proiect afișat':n+' proiecte afișate',empty:'Niciun proiect nu corespunde filtrelor.',featured:'Provocări recente',featuredTitle:'Patru experimente recente, grupate într-o colecție clară',featuredText:'Studii vizuale și interactive separate de produsele CRM.',open:'Deschide proiectul',a11y:'Scorecard accesibilitate',checks:['Tastatură + focus','Contrast','Mișcare redusă','HTML semantic + text alternativ'],pass:'6/6 verificări',a11yTitle:'WCAG verificabil pentru proiectele-cheie',a11yText:'Criterii urmărite explicit: tastatură, focus, contrast, reduced motion, semantică și alternative text.',details:'Vezi scorecard-ul complet',change:'Vezi changelog-ul'},
    en:{search:'Search projects',placeholder:'Name, technology or outcome…',category:'Category',status:'Status',all:'All',live:'Live',caseStudy:'Case study',soon:'Roadmap',recent:'Recent & games',studio:'Studio',results:n=>n===1?'1 project shown':n+' projects shown',empty:'No projects match these filters.',featured:'Featured Challenges',featuredTitle:'Four recent experiments in one clear collection',featuredText:'Visual and interactive studies kept separate from the CRM products.',open:'Open project',a11y:'Accessibility scorecard',checks:['Keyboard + focus','Contrast','Reduced motion','Semantic HTML + alt text'],pass:'6/6 checks',a11yTitle:'Verifiable WCAG checks for key projects',a11yText:'Explicit checks: keyboard, focus, contrast, reduced motion, semantics and text alternatives.',details:'Open the full scorecard',change:'Open changelog'}
  };
  const t=()=>ro()?copy.ro:copy.en;
  const norm=s=>(s||'').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function setupDiscovery(){
    const first=document.querySelector('#crm-projects .project-collection')||document.querySelector('#marketing-tech .project-collection');
    if(!first||document.getElementById('portfolio-tools'))return;
    const tools=document.createElement('div'); tools.id='portfolio-tools'; tools.className='portfolio-tools glass';
    tools.innerHTML=`<div class="portfolio-tools-grid"><label>${t().search}<input id="portfolio-search" type="search" autocomplete="off" placeholder="${t().placeholder}"></label><label>${t().category}<select id="portfolio-category"><option value="">${t().all}</option><option value="crm">CRM</option><option value="studio">${t().studio}</option><option value="marketing">Marketing-Tech</option><option value="recent">${t().recent}</option></select></label><label>${t().status}<select id="portfolio-status"><option value="">${t().all}</option><option value="live">${t().live}</option><option value="case-study">${t().caseStudy}</option><option value="soon">${t().soon}</option></select></label></div><p class="portfolio-results" id="portfolio-results" role="status" aria-live="polite"></p>`;
    first.parentElement.insertBefore(tools,first);
    // Only the Collections chapter is filtered and counted, so the result matches the tab totals.
    const cards=[...document.querySelectorAll('#crm-projects .project-card,#digital-products .project-card,#marketing-tech .project-card,#latest-github .project-card')];
    const seen=new Set();
    cards.forEach(card=>{
      const title=norm(card.querySelector('h3')?.textContent);
      const primary=card.querySelector('a[href]')?.href||'';
      const key=title+'|'+primary;
      if(seen.has(key)&&!card.closest('#latest-github')){card.remove();return;} seen.add(key);
      const section=card.closest('section')?.id||'';
      card.dataset.search=norm(card.textContent);
      card.dataset.category=section==='marketing-tech'?'marketing':section==='crm-projects'?'crm':section==='latest-github'?'recent':section==='digital-products'?'studio':'case-study';
      card.dataset.status=card.classList.contains('project-card-soon')?'soon':[...card.querySelectorAll('a[href]')].some(a=>/case-study|projects\//.test(a.getAttribute('href')))?'case-study':'live';
    });
    const search=tools.querySelector('#portfolio-search'), category=tools.querySelector('#portfolio-category'), status=tools.querySelector('#portfolio-status'), out=tools.querySelector('#portfolio-results');
    function apply(){
      const q=norm(search.value); let visible=0;
      cards.filter(c=>c.isConnected).forEach(card=>{
        const show=(!q||card.dataset.search.includes(q))&&(!category.value||card.dataset.category===category.value)&&(!status.value||card.dataset.status===status.value);
        card.hidden=!show;if(show&&!card.closest('[data-collection-hidden]'))visible++;
      });
      out.textContent=visible?t().results(visible):t().empty;
    }
    [search,category,status].forEach(el=>el.addEventListener(el===search?'input':'change',apply));
    // The count follows the collection tab too: only cards on screen are counted.
    document.querySelectorAll('#ch-colectii .collection-tab').forEach(tab=>tab.addEventListener('click',()=>setTimeout(apply))); apply();
  }
  function addFeatured(){
    const now=document.getElementById('now'); if(!now||document.getElementById('featured-challenges'))return;
    const items=[
      ['Email Alerts','Alerte email bilingve, dark mode și accesibilitate.','https://laurandreea10.github.io/Email-Alerts/'],
      ['MoonMail','Receipt email cosmic, construit ca challenge vizual.','https://laurandreea10.github.io/MoonMail-Cosmic-Receipt-Email/'],
      ['Signal Orbit','Studio accesibil pentru semnături email.','https://laurandreea10.github.io/LAURAI-SIGNAL-ORBIT/'],
      ['Bounce Signal','Experiență interactivă inspirată de email bounce.','https://laurandreea10.github.io/LAURAI-BOUNCE-SIGNAL/']
    ];
    const sec=document.createElement('section');sec.id='featured-challenges';sec.className='featured-challenges';sec.setAttribute('aria-labelledby','featured-title');
    sec.innerHTML=`<div class="container"><span class="eyebrow">${t().featured}</span><h2 id="featured-title">${t().featuredTitle}</h2><p class="section-subtitle">${t().featuredText}</p><div class="challenge-grid">${items.map((x,i)=>`<article class="challenge-card glass"><span class="tag">0${i+1}</span><h3>${x[0]}</h3><p>${x[1]}</p><div class="card-actions"><a class="btn btn-secondary" href="${x[2]}" target="_blank" rel="noopener noreferrer">${t().open} ↗</a></div></article>`).join('')}</div></div>`;
    const hubs=document.querySelector('#ecosystem-hubs .container');
    if(hubs){
      const det=document.createElement('details');det.id='featured-challenges';det.className='featured-more';
      det.innerHTML=`<summary>${ro()?'Experimente recente':'Recent experiments'} (${items.length})</summary><p class="section-subtitle">${t().featuredText}</p>`+sec.querySelector('.challenge-grid').outerHTML;
      hubs.appendChild(det);
    } else now.insertAdjacentElement('afterend',sec);
  }
  function addScorecard(){
    const proof=document.getElementById('proof-of-work');if(!proof||document.getElementById('accessibility-scorecard'))return;
    const sec=document.createElement('section');sec.id='accessibility-scorecard';sec.className='a11y-scorecard';sec.setAttribute('aria-labelledby','a11y-title');
    sec.innerHTML=`<div class="container"><span class="eyebrow">${t().a11y}</span><h2 id="a11y-title">${t().a11yTitle}</h2><p class="section-subtitle">${t().a11yText}</p><div class="scorecard-grid">${['Alpis Fusion CRM','ClientFlow','Alpis Impact Path','Portfolio'].map((n,i)=>`<article class="scorecard-card glass"><span class="score-value">${i===3?'100 Lighthouse':t().pass}</span><h3>${n}</h3><ul class="score-list">${t().checks.map(c=>`<li>${c}</li>`).join('')}</ul></article>`).join('')}</div><div class="portfolio-meta-links"><a class="btn btn-primary" href="accessibility-scorecard.html">${t().details}</a><a class="btn btn-secondary" href="CHANGELOG.md">${t().change}</a></div></div>`;
    proof.insertAdjacentElement('afterend',sec);
  }
  function init(){setupDiscovery();addFeatured();addScorecard();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();