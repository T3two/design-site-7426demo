/* Pair of Dice / Design 3.0
   Progressive editorial enhancements. The existing robot/CAD engine remains
   authoritative. No vendor cursor libraries, page blocking, or fake 3D.
*/
(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const $$=s=>[...document.querySelectorAll(s)];
  const mobile=matchMedia('(max-width:780px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let activePage='',modal=null,input=null,results=null,launchFocus=null;
  let filtered=[],selected=0,rafId=0,chapterHeaders=[];
  const pickPage=()=>new URLSearchParams(location.search).get('page')||'home';
  const robotChapters={
    'robot-2026':[
      ['The drivetrain','27 × 27 in / MK5N','drivetrain'],
      ['The intake','1.5 in roller / Kraken X60','intake'],
      ['Fuel storage','Extending hopper / SRPP','hopper'],
      ['The feeder','Five belts / 9:1 blades','feeder-queuer'],
      ['Independent aiming','370° turret / three Limelights','turret'],
      ['The shooter','40.125° hood / 8 lb brass','shooter'],
      ['Endgame','30 in telescoping climber','climber']
    ],
    'robot-2025':[
      ['The drivetrain','28 × 28 in / MK4i','drivetrain'],
      ['The elevator','Three stages / 24:1 drive','elevator'],
      ['The wrist','48:1 wrist drive','carriage'],
      ['Dual-purpose claw','CORAL and ALGAE rollers','claw'],
      ['Endgame','Deep-cage climber','climber']
    ]
  };
  const searchTerms={
    'robot-2026':'ricochet 2026 rebuilt shooter flywheel brass turret hopper intake climber robot cad',
    'robot-2025':'deadpool 2025 reefscape elevator coral algae claw climber',
    'design-teaching':'design teaching how to learn engineering',
    'design-philosophy':'design process prototype iteration reasoning',
    'cad-featurescript':'onshape featurescript CAD parametric',
    'cad-library':'cad models assemblies 3d library',
    'cad-parts':'parts 3d',
    'cad-assemblies':'assemblies 3d robots',
    'motors':'kraken neo electric motors',
    'power-transmission':'gears shafts belts pulleys',
    'tshirt-cannon':'t-shirt cannon offseason archive',
    'sponsors':'team sponsors'
  };
  function go(page){
    if(!page)return;
    closeSearch();
    // Reuse the existing SPA router; its click handlers manage page lifecycle.
    const link=$$('#navigation a[data-page]').find(a=>a.dataset.page===page);
    if(link){
      link.click();
      document.querySelector('#sidebar')?.classList.remove('open');
      document.querySelector('#menuButton')?.setAttribute('aria-expanded','false');
      window.scrollTo({top:0,behavior:'instant'});
    }else location.href='?page='+encodeURIComponent(page);
    requestAnimationFrame(enhance);
  }
  function entries(){
    const seen=new Set(),rows=[];
    for(const link of $$('#navigation a[data-page]')){
      const id=link.dataset.page;
      if(seen.has(id))continue;seen.add(id);
      const name=link.textContent.trim();
      rows.push({id,name,words:(name+' '+(searchTerms[id]||'')).toLowerCase()});
    }
    return rows;
  }
  function buildSearch(){
    modal=document.createElement('div');
    modal.id='v3Command';modal.className='v3-command';modal.hidden=true;
    modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-labelledby','v3CommandTitle');
    modal.innerHTML='<div class="v3-command-panel"><div class="v3-command-header">'+
      '<strong id="v3CommandTitle">FIND IN THE ENGINEERING ARCHIVE</strong>'+
      '<button class="v3-command-close" type="button" aria-label="Close search">×</button></div>'+
      '<input class="v3-command-input" type="search" autocomplete="off" spellcheck="false"'+
      ' placeholder="Search robots, mechanisms, CAD…" aria-label="Search archive pages">'+
      '<div class="v3-command-results" role="listbox" aria-label="Search results"></div>'+
      '<div class="v3-command-footer"><span>↑ ↓ NAVIGATE　↵ OPEN</span><span>ESC TO CLOSE</span></div></div>';
    document.body.append(modal);
    input=modal.querySelector('input');results=modal.querySelector('.v3-command-results');
    modal.querySelector('.v3-command-close').addEventListener('click',closeSearch);
    modal.addEventListener('mousedown',e=>{if(e.target===modal)closeSearch()});
    input.addEventListener('input',()=>renderResults());
    input.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        if(filtered.length){
          selected=(selected+(e.key==='ArrowDown'?1:-1)+filtered.length)%filtered.length;
          drawResults();results.children[selected]?.scrollIntoView({block:'nearest'});
        }
      }else if(e.key==='Enter'&&filtered[selected]){
        e.preventDefault();go(filtered[selected].id);
      }
    });
    document.addEventListener('keydown',e=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault();modal.hidden?openSearch():closeSearch();
      }else if(e.key==='Escape'&&!modal.hidden){e.preventDefault();closeSearch()}
      if(!modal.hidden&&e.key==='Tab'){
        const targets=[input,modal.querySelector('.v3-command-close'),
          ...modal.querySelectorAll('.v3-command-item')];
        const idx=targets.indexOf(document.activeElement);
        if(e.shiftKey&&idx===0){e.preventDefault();targets.at(-1)?.focus()}
        else if(!e.shiftKey&&idx===targets.length-1){e.preventDefault();targets[0]?.focus()}
      }
    });
    $$('[data-v3-search]').forEach(b=>b.addEventListener('click',openSearch));
  }
  function openSearch(){
    if(!modal)return;
    launchFocus=document.activeElement;
    modal.hidden=false;document.body.classList.add('v3-search-open');
    input.value='';selected=0;renderResults();
    input.focus({preventScroll:true});
  }
  function closeSearch(){
    if(!modal||modal.hidden)return;
    modal.hidden=true;document.body.classList.remove('v3-search-open');
    if(launchFocus?.isConnected)launchFocus.focus({preventScroll:true});
  }
  function renderResults(){
    const q=input.value.trim().toLowerCase();
    filtered=entries().filter(row=>!q||q.split(/\s+/).every(t=>row.words.includes(t)));
    if(q)filtered.sort((a,b)=>{
      const score=x=>x.name.toLowerCase().startsWith(q)?0:x.words.indexOf(q)>=0?1:2;
      return score(a)-score(b);
    });
    filtered=filtered.slice(0,14);selected=0;drawResults();
  }
  function drawResults(){
    results.replaceChildren();
    if(!filtered.length){
      const blank=document.createElement('div');blank.className='v3-command-empty';
      blank.textContent='No matches. Try a season, mechanism, or CAD topic.';
      results.append(blank);return;
    }
    filtered.forEach((entry,index)=>{
      const btn=document.createElement('button');btn.type='button';
      btn.className='v3-command-item';btn.setAttribute('role','option');
      btn.setAttribute('aria-selected',String(index===selected));
      const number=document.createElement('span');number.textContent=String(index+1).padStart(2,'0');
      const label=document.createElement('div');
      const title=document.createElement('strong');title.textContent=entry.name;
      const desc=document.createElement('small');desc.textContent=searchTerms[entry.id]?
        searchTerms[entry.id].split(' ').slice(0,7).join(' ') : 'Engineering archive page';
      label.append(title,desc);
      const arrow=document.createElement('i');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
      btn.append(number,label,arrow);
      btn.addEventListener('mouseenter',()=>{selected=index;results.querySelectorAll('.v3-command-item').forEach((c,j)=>c.setAttribute('aria-selected',String(j===selected)))});
      btn.addEventListener('click',()=>go(entry.id));
      results.append(btn);
    });
  }
  const revealObserver='IntersectionObserver'in window&&
    !reduced.matches?new IntersectionObserver(items=>{
      for(const item of items){
        if(item.isIntersecting){item.target.classList.add('v3-visible');revealObserver.unobserve(item.target)}
      }
    },{threshold:.08,rootMargin:'0px 0px -28px 0px'}):null;
  function observeReveals(){
    if(!revealObserver)return;
    document.documentElement.classList.add('v3-motion-ready');
    $$('[data-v3-reveal]:not(.v3-visible)').forEach(e=>revealObserver.observe(e));
  }
  function makeIssue(article,page){
    if(article.querySelector('.v3-page-issue'))return;
    const issue=document.createElement('div');issue.className='v3-page-issue';
    const season=document.createElement('span');
    season.textContent=page==='robot-2026'?'2026 / REBUILT':'2025 / REEFSCAPE';
    const controls=document.createElement('nav');
    controls.setAttribute('aria-label','Binder shortcuts');
    const viewer=document.createElement('a');
    viewer.href='#robot-explorer';
    viewer.textContent='CAD workbench';
    const chapters=document.createElement('select');
    chapters.setAttribute('aria-label','Jump to binder chapter');
    chapters.add(new Option('Jump to chapter…',''));
    for(const heading of article.querySelectorAll(':scope > h2[id]')){
      chapters.add(new Option(heading.textContent.split(' / ')[0],heading.id));
    }
    chapters.addEventListener('change',()=>{
      const target=document.getElementById(chapters.value);
      if(!target)return;
      location.hash=target.id;
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      chapters.value='';
    });
    controls.append(viewer,chapters);
    issue.append(season,controls);
    article.prepend(issue);
  }
  function makeNarrative(article,page){
    if(article.querySelector('.v3-narrative'))return;
    const stats=article.querySelector('.ricochet-facts');
    if(!stats)return;
    const panel=document.createElement('section');panel.className='v3-narrative';
    panel.setAttribute('aria-label','Explore robot engineering systems');
    const left=document.createElement('div');
    const kicker=document.createElement('span');kicker.className='v3-narrative-kicker';
    kicker.textContent='THE MECHANISMS / '+(page==='robot-2026'?'REBUILT':'REEFSCAPE');
    const heading=document.createElement('h2');heading.textContent=page==='robot-2026'?'Inside RICOCHET':'Inside DEADPOOL';
    left.append(kicker,heading);
    const list=document.createElement('div');list.className='v3-narrative-list';
    for(const [idx,entry] of robotChapters[page].entries()){
      const a=document.createElement('a');a.className='v3-narrative-row';
      a.href='#robot-explorer';a.dataset.v3Focus=entry[2];
      const n=document.createElement('span');n.textContent=String(idx+1).padStart(2,'0');
      const t=document.createElement('strong');t.textContent=entry[0];
      const spec=document.createElement('b');spec.textContent=entry[1];
      a.append(n,t,spec);list.append(a);
    }
    panel.append(left,list);
    stats.insertAdjacentElement('afterend',panel);
    panel.addEventListener('click',event=>{
      const link=event.target.closest('[data-v3-focus]');if(!link)return;
      event.preventDefault();
      const jump=article.querySelector('[data-explore-system="'+link.dataset.v3Focus+'"]');
      if(jump)jump.click(); else article.querySelector('.robot-theater, .robot-explorer-slot')?.
        scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    });
  }
  function arrangeRobotArticle(article){
    const heading=article.querySelector(':scope > h1');
    const hero=article.querySelector(':scope > .ricochet-hero');
    const facts=article.querySelector(':scope > .ricochet-facts');
    if(!heading||!hero||!facts||heading.nextElementSibling===hero)return;
    const beforeHero=[];
    let cursor=heading.nextElementSibling;
    while(cursor&&cursor!==hero){
      if(cursor.tagName==='P')beforeHero.push(cursor);
      cursor=cursor.nextElementSibling;
    }
    // Introduce the actual machine before the chapter navigation and binder
    // narrative. This uses the team's existing real CAD imagery, not stock art.
    heading.insertAdjacentElement('afterend',hero);
    hero.insertAdjacentElement('afterend',facts);
    let after=facts;
    for(const paragraph of beforeHero){
      after.insertAdjacentElement('afterend',paragraph);
      after=paragraph;
    }
    const outline=article.querySelector(':scope > .article-outline');
    if(outline){
      after.insertAdjacentElement('afterend',outline);
      after=outline;
    }
    const narrative=article.querySelector(':scope > .v3-narrative');
    if(narrative)after.insertAdjacentElement('afterend',narrative);
    article.dataset.v3Arranged='yes';
  }
  function makeEvolution(article,page){
    if(article.querySelector('.v3-evolution'))return;
    const chapters={
      'robot-2026':[
        {
          title:'Shooter geometry',system:'shooter',reference:'2026 binder / pp. 10, 15, 18',
          before:['Earlier direction','3-inch brass wheel, adjustable hood, and pulleys.',
            'The team explored compression and adjustable geometry while refining the scoring package.'],
          after:['Final documented direction','4-inch, 8 lb brass flywheel; fixed 40.125° hood; direct wheel coupling.',
            'Packaging and repeatability led to the fixed-angle architecture. Later 1-inch aluminum backrollers addressed backspin after Arizona.']
        },
        {
          title:'Intake reliability',system:'intake',reference:'2026 binder / pp. 6, 17',
          before:['Earlier geometry','Live-axle intake with evolving roller compression and motor position.',
            'The design record notes that bearings fell out and FUEL could become trapped near the roller.'],
          after:['Revised assembly','Dead axle, stabilizing kick plate, backing plate, revised compression and X60 drive.',
            'The team also added bearings to decrease friction where the intake and hopper interact.']
        },
        {
          title:'Climber packaging',system:'climber',reference:'2026 binder / pp. 11, 16',
          before:['CAD studies, not fabricated','Three early climb concepts were brainstormed in CAD.',
            'The binder explicitly states these were never fabricated or physically tested.'],
          after:['Final direction','Three-stage telescoping climber with 30-inch maximum extension and Kraken X60 at 45:1.',
            'The selection emphasized compact packaging, limited resources, and simpler programming.']
        }
      ],
      'robot-2025':[
        {
          title:'Elevator strategy',system:'elevator',reference:'2025 binder / pp. 3, 9',
          before:['First design direction','Two-stage elevator concept for the trough through L3 and ground ALGAE pickup.',
            'The initial geometry matched the team’s narrower early scoring strategy.'],
          after:['Final direction','Three-stage elevator, approximately 41 to 90 inches, two Krakens at 24:1.',
            'The expanded mechanism enabled the team to pursue L4 and the Barge.']
        },
        {
          title:'Floor ALGAE intake',system:'claw',reference:'2025 binder / p. 11',
          before:['Experimental concept','A separate floor ALGAE intake was developed and prototyped.',
            'The team liked the simplicity but reconsidered the mechanism as constraints evolved.'],
          after:['Final integration','The floor intake was removed from the competition robot.',
            'Weight restrictions and strategy priorities favored the other critical subsystems.']
        },
        {
          title:'Climber alignment',system:'climber',reference:'2025 binder / pp. 6, 10',
          before:['Initial inspiration','A Ri3D RustHOUNDS-inspired deep-cage climber concept.',
            'The team found that its own robot’s center of gravity and packaging differed.'],
          after:['Revised direction','Guides brought the cage inward around the elevator and claw.',
            'The team adjusted the approach to obtain the needed position and climb clearance.']
        }
      ]
    };
    const data=chapters[page];if(!data)return;
    const section=document.createElement('section');
    section.className='v3-evolution';
    section.setAttribute('aria-label','Documented robot design comparisons');
    section.innerHTML='<div class="v3-evolution-header"><span class="v3-evolution-eyebrow">ENGINEERING REVISION / TECHNICAL BINDER</span>'+
      '<div class="v3-evolution-title"><h2>Subsystem revisions</h2>'+
      '<p>Select a subsystem to compare its earlier design with the revision recorded in the team binder.</p></div></div>'+
      '<div class="v3-evolution-tabs" role="tablist" aria-label="Subsystem design comparisons"></div>'+
      '<div class="v3-evolution-pair" role="tabpanel" tabindex="0">'+
      '<div class="v3-evolution-before"><span>01 / EARLIER DIRECTION</span><h3></h3><strong></strong><p></p></div>'+
      '<div class="v3-evolution-after"><span>02 / DOCUMENTED REVISION</span><h3></h3><strong></strong><p></p></div>'+
      '</div><div class="v3-evolution-bottom"><span class="v3-evolution-source"></span>'+
      '<a href="#robot-explorer" class="v3-evolution-explore">INSPECT THE CURRENT CAD　↗</a></div>';
    const tabs=section.querySelector('.v3-evolution-tabs');
    const before=section.querySelector('.v3-evolution-before');
    const after=section.querySelector('.v3-evolution-after');
    const source=section.querySelector('.v3-evolution-source');
    const view=section.querySelector('.v3-evolution-explore');
    const panel=section.querySelector('.v3-evolution-pair');
    const buttons=[];
    let selected=0;
    function activate(i){
      selected=i;const change=data[i];
      buttons.forEach((button,j)=>{
        button.setAttribute('aria-selected',String(i===j));
        button.tabIndex=i===j?0:-1;
      });
      for(const [element,arr] of [[before,change.before],[after,change.after]]){
        element.querySelector('h3').textContent=arr[0];
        element.querySelector('strong').textContent=arr[1];
        element.querySelector('p').textContent=arr[2];
      }
      source.textContent=change.reference;
      panel.setAttribute('aria-labelledby',buttons[i].id);
      view.dataset.v3Focus=change.system;
    }
    data.forEach((item,i)=>{
      const button=document.createElement('button');button.type='button';
      button.id='v3-evolution-'+page+'-'+i;
      button.className='v3-evolution-tab';button.setAttribute('role','tab');
      button.textContent=String(i+1).padStart(2,'0')+'　'+item.title;
      button.addEventListener('click',()=>activate(i));
      button.addEventListener('keydown',event=>{
        if(event.key==='ArrowRight'||event.key==='ArrowLeft'||event.key==='Home'||event.key==='End'){
          event.preventDefault();
          const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:
            (selected+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
          activate(next);buttons[next].focus();
        }
      });
      buttons.push(button);tabs.append(button);
    });
    section.querySelector('.v3-evolution-explore').addEventListener('click',event=>{
      event.preventDefault();
      const jump=article.querySelector('[data-explore-system="'+view.dataset.v3Focus+'"]');
      if(jump)jump.click();
      else article.querySelector('.robot-theater, .robot-explorer-slot')?.
        scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    });
    const narrative=article.querySelector('.v3-narrative');
    if(narrative)narrative.insertAdjacentElement('afterend',section);
    else article.querySelector('.ricochet-facts')?.insertAdjacentElement('afterend',section);
    activate(0);
  }
  function makeLearning(article){
    if(article.querySelector('.v3-learning-paths'))return;
    const intro=article.querySelector('p');if(!intro)return;
    const section=document.createElement('section');section.className='v3-learning-paths';
    const head=document.createElement('div');head.className='v3-learning-heading';
    const title=document.createElement('h2');title.textContent='CHOOSE YOUR PATH.';
    const mark=document.createElement('span');mark.textContent='FOUR WAYS IN / START ANYWHERE';
    head.append(title,mark);section.append(head);
    const cards=[
      ['design-philosophy','Define the problem','Strategy, prototypes, evidence and decisions'],
      ['cad-featurescript','Build the model','Parametric CAD and FeatureScript'],
      ['power-transmission','Understand motion','What belts, shafts, bearings and gears do'],
      ['robot-2026','Study a real machine','RICOCHET / the 2026 engineering file']
    ];
    cards.forEach(([id,name,description],idx)=>{
      const a=document.createElement('a');a.className='v3-learning-card';
      a.href='?page='+id;a.dataset.v3Page=id;
      const n=document.createElement('span');n.textContent=String(idx+1).padStart(2,'0');
      const t=document.createElement('strong');t.textContent=name;
      const d=document.createElement('small');d.textContent=description;
      const arrow=document.createElement('i');arrow.textContent='↗';
      a.append(n,t,d,arrow);section.append(a);
    });
    intro.insertAdjacentElement('afterend',section);
    const illustration=document.createElement('div');illustration.className='v3-learning-illustration';
    for(const [idx,title,small] of [
      [1,'QUESTION.','DEFINE THE NEED'],
      [2,'PROTOTYPE.','TEST THE CONCEPT'],
      [3,'DOCUMENT.','KEEP THE EVIDENCE']
    ]){
      const col=document.createElement('div');
      const mark=document.createElement('span');mark.textContent='0'+idx+' / '+small;
      const t=document.createElement('strong');t.textContent=title;
      col.append(mark,t);illustration.append(col);
    }
    section.insertAdjacentElement('afterend',illustration);
    makeLearningLab(illustration);
  }
  function makeLearningLab(after){
    if(document.querySelector('.v3-learning-lab'))return;
    const lessons=[
      {
        step:'PACKAGING / HOPPER',
        question:'You need more FUEL capacity, but your robot must still pass below the trench. Which design choice addresses both?',
        options:['A permanently taller storage box','A hopper that extends horizontally when needed'],
        correct:1,
        note:'The 2026 RICOCHET binder (p. 7) describes the horizontal extension as the compromise between capacity and trench clearance.'
      },{
        step:'SYSTEM INTEGRATION / WIRING',
        question:'The drivetrain rails must also accommodate electrical wiring. What does the documented frame design include?',
        options:['Through-cutouts in the inner rails','No allowance for wire routing'],
        correct:0,
        note:'RICOCHET uses 2 × 1 × 1/8-inch aluminum inner rails with wiring cutouts (binder p. 5). This is a real integration requirement.'
      },{
        step:'EVIDENCE / DOCUMENTATION',
        question:'The binder shows three early climber concepts. Which statement is supported by the design record?',
        options:['Three concepts were developed in CAD but not fabricated','Three physical climber prototypes were experimentally tested'],
        correct:0,
        note:'The team explicitly says the earlier climber concepts were not fabricated (binder p. 16). Good documentation distinguishes a concept from a tested result.'
      }
    ];
    const root=document.createElement('section');
    root.className='v3-learning-lab';
    root.setAttribute('aria-labelledby','v3LabHeading');
    root.innerHTML='<div class="v3-lab-meta"><span>DESIGN DECISIONS / FIELD NOTES</span><span class="v3-lab-count">01 / 03</span></div>'+
      '<div class="v3-lab-body"><div class="v3-lab-left">'+
      '<span class="v3-lab-kicker">INTERACTIVE CASE STUDY</span>'+
      '<h2 id="v3LabHeading">THINK LIKE A DESIGNER.</h2>'+
      '<p>Every mechanism is a tradeoff. Work through three real decisions from RICOCHET’s technical binder.</p>'+
      '<a href="?page=robot-2026" data-v3-page="robot-2026">READ THE FULL RICOCHET BINDER NOTES ↗</a>'+
      '</div><div class="v3-lab-right"><span class="v3-lab-step"></span>'+
      '<h3 class="v3-lab-question"></h3><div class="v3-lab-options"></div>'+
      '<div class="v3-lab-feedback" aria-live="polite" hidden></div>'+
      '<button class="v3-lab-next" type="button" hidden>CONTINUE TO NEXT DECISION　→</button>'+
      '</div></div><div class="v3-lab-progress"><span></span></div>';
    after.insertAdjacentElement('afterend',root);
    let current=0,answered=false;
    const count=root.querySelector('.v3-lab-count'),
      step=root.querySelector('.v3-lab-step'),
      question=root.querySelector('.v3-lab-question'),
      options=root.querySelector('.v3-lab-options'),
      feedback=root.querySelector('.v3-lab-feedback'),
      next=root.querySelector('.v3-lab-next'),
      progress=root.querySelector('.v3-lab-progress span');
    function paint(){
      answered=false;
      const lesson=lessons[current];
      count.textContent=String(current+1).padStart(2,'0')+' / 03';
      step.textContent='0'+(current+1)+'　'+lesson.step;
      question.textContent=lesson.question;
      feedback.hidden=true;feedback.textContent='';
      next.hidden=true;
      options.replaceChildren();
      lesson.options.forEach((name,idx)=>{
        const b=document.createElement('button');
        b.type='button';b.className='v3-lab-option';
        b.innerHTML='<span>'+String(idx+1).padStart(2,'0')+'</span><strong></strong><i aria-hidden="true">↗</i>';
        b.querySelector('strong').textContent=name;
        b.addEventListener('click',()=>{
          if(answered)return;
          answered=true;
          const correct=idx===lesson.correct;
          b.classList.add(correct?'is-correct':'is-incorrect');
          options.querySelectorAll('button').forEach(x=>x.disabled=true);
          feedback.textContent=(correct?'SUPPORTED BY THE BINDER. ':'REVISIT THE EVIDENCE. ')+lesson.note;
          feedback.hidden=false;next.hidden=false;
          next.textContent=current===lessons.length-1?'RESTART THE EXERCISE　↻':
            'CONTINUE TO NEXT DECISION　→';
          progress.style.width=((current+1)/lessons.length*100)+'%';
          root.dataset.answered=String(current+1);
        });
        options.append(b);
      });
      progress.style.width=((current)/lessons.length*100)+'%';
    }
    next.addEventListener('click',()=>{
      current=(current+1)%lessons.length;paint();
      question.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
    });
    paint();
  }
  function enhance(){
    const page=pickPage(),article=$('#content');
    document.body.classList.toggle('v3-robot-page',page==='robot-2025'||page==='robot-2026');
    document.body.classList.toggle('v3-learning-page',page==='design-teaching');
    document.body.dataset.v3Page=page;
    $$('.v3-topnav a').forEach(a=>a.setAttribute('aria-current',a.dataset.v3Page===page?'page':'false'));
    if(page==='robot-2025'||page==='robot-2026'){
      if(article?.querySelector('.ricochet-facts')){
        makeIssue(article,page);makeNarrative(article,page);arrangeRobotArticle(article);makeEvolution(article,page);
      }
    }
    if(page==='design-teaching'&&article?.querySelector('h1'))makeLearning(article);
    const marker=$('.v3-chapter-marker');if(marker){marker.remove()}
    chapterHeaders=page.startsWith('robot-')&&page!=='robot-archive'&&article?
      [...article.querySelectorAll(':scope > h2[id]')]:[];
    observeReveals();updateScroll();
    window.__designV3QA={page,searchReady:!!modal,featured:!!$('#v3Featured'),
      narrative:!!article?.querySelector('.v3-narrative'),
      learning:!!article?.querySelector('.v3-learning-paths'),
      chapters:chapterHeaders.length};
  }
  function updateScroll(){
    const body=document.body,bar=$('#v3ReadingProgress');
    if(bar){
      const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
      bar.style.width=Math.max(0,Math.min(100,(scrollY/max)*100))+'%';
    }
    if(!body.classList.contains('v3-robot-page')||!chapterHeaders.length)return;
    const landingLine=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      +parseFloat(getComputedStyle(chapterHeaders[0]).scrollMarginTop)+1;
    const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-1;
    const now=atEnd?chapterHeaders.at(-1):chapterHeaders.filter(h=>h.getBoundingClientRect().top<=landingLine).at(-1);
    const title=now?.textContent?.trim()||'Engineering file';
    for(const link of $$('.outline-links a')){
      const current=Boolean(now && link.hash==='#'+now.id);
      if(link.getAttribute('aria-current')===String(current))continue;
      link.setAttribute('aria-current',String(current));
      if(current){
        const strip=link.parentElement;
        const bounds=strip.getBoundingClientRect(),item=link.getBoundingClientRect();
        if(item.left<bounds.left || item.right>bounds.right)
          strip.scrollLeft+=item.left-bounds.left;
      }
    }
    if(scrollY>700&&!mobile.matches){
      let marker=$('.v3-chapter-marker');
      if(!marker){
        marker=document.createElement('div');marker.className='v3-chapter-marker';
        marker.setAttribute('aria-hidden','true');
        marker.append(document.createElement('small'),document.createElement('span'));
        document.body.append(marker);
      }
      marker.querySelector('small').textContent='NOW READING';
      marker.querySelector('span').textContent=title.slice(0,38);
    }else $('.v3-chapter-marker')?.remove();
  }
  function scheduleUpdate(){
    if(rafId)return;
    rafId=requestAnimationFrame(()=>{rafId=0;enhance()});
  }
  function enableRobotStudy(){
    const figure=$('#ricochetStudy');
    if(!figure)return;
    const controls=figure.querySelector('fieldset'), link=figure.querySelector('a');
    const caption=figure.querySelector('.pod-caption span');
    const views={
      intake:['Over-bumper intake','Over-bumper roller','section-4','When the intake bearings came out, we switched the roller from a live axle to a dead axle.'],
      hopper:['Extending hopper','Drawer slides','section-5','We used cabinet drawer slides to extend the hopper. Bearings along its front wall keep it from rubbing against the intake.'],
      shooter:['Fixed-hood shooter','40.125° hood','section-8','After Arizona, we added one-inch aluminum backrollers. We wanted less backspin so fuel would stop bouncing back toward the neutral zone.']
    };
    const originalLink=link.cloneNode(true), originalCaption=caption.textContent;
    const binderLink=$('.pod-hero-copy .pod-link');
    const binderLabel=binderLink.firstElementChild.textContent;
    const note=$('.pod-hero-copy p'), overview=note.textContent;
    function selectView(){
      const key=controls.querySelector(':checked').value, view=views[key];
      let next=originalLink.cloneNode(true);
      if(view){
        const img=next.querySelector('img');
        img.removeAttribute('srcset');
        img.src='assets/robots/2026/mechanisms/'+key+'.webp';
        img.alt='RICOCHET '+view[0].toLowerCase()+' isolated in CAD';
        next.href='?page=robot-2026#'+view[2];
        next.removeAttribute('data-page');
        next.setAttribute('aria-label','Read the '+key+' chapter');
      }
      figure.querySelector('a').replaceWith(next);
      binderLink.href=next.href;
      if(view)binderLink.removeAttribute('data-page');
      else binderLink.dataset.page='robot-2026';
      binderLink.firstElementChild.textContent=view?'Read the '+key+' chapter':binderLabel;
      note.textContent=view?view[3]:overview;
      caption.textContent=view?view[0]+' · '+view[1]:originalCaption;
    }
    controls.addEventListener('change',selectView);
    controls.hidden=false;
    window.addEventListener('pageshow',()=>{if(!controls.querySelector('input[value="full"]').checked)selectView()});
  }
  document.addEventListener('DOMContentLoaded',()=>{
    enableRobotStudy();
    buildSearch();
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[data-v3-page]');
      if(!a)return;
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();go(a.dataset.v3Page);
    });
    const container=$('#content');
    container?.addEventListener('binder-content-ready',enhance);
    window.addEventListener('popstate',scheduleUpdate);
    window.addEventListener('scroll',()=>requestAnimationFrame(updateScroll),{passive:true});
    window.addEventListener('resize',()=>requestAnimationFrame(updateScroll),{passive:true});
    enhance();
  },{once:true});
})();
