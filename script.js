const root=document.documentElement;
const theme=document.querySelector('#theme');
function setTheme(dark){
  root.classList.toggle('dark',dark);
  theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
  theme.querySelector('path').setAttribute('d',dark?
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4':
    'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z');
}
try{setTheme(localStorage.getItem('portfolio-theme')==='dark')}catch{}
theme.onclick=()=>{
  setTheme(!root.classList.contains('dark'));
  try{localStorage.setItem('portfolio-theme',root.className)}catch{}
};
const menu=document.querySelector('#menu'),nav=document.querySelector('nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
  if(open)nav.querySelector('a').focus();
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
const sections=[...document.querySelectorAll('section:not(#activities)')];
function highlight(){
  const current=window.scrollY+innerHeight>=root.scrollHeight-3?sections.at(-1):
    sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.32).at(-1)||sections[0];
  for(const a of nav.querySelectorAll('a')){
    if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
highlight();
addEventListener('scroll',highlight,{passive:true});
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}
  }));
  sections.slice(1).forEach(s=>observer.observe(s));
}

// LeetCode public profile. Keep the last verified counts during network failures.
function setupLeetCode(){
  const key='leetcode:bhuvanabburi:v1', interval=15*60*1000;
  const status=document.querySelector('#lc-status');
  const counts=document.querySelectorAll('.lc-counts dd');
  const bars=document.querySelectorAll('.lc-chart i');
  let lastCheck=0, pending=false, saved=status.textContent;
  function render({values,rank,time}){
    if(!Array.isArray(values)||values.length!==4||
      !values.every(n=>Number.isSafeInteger(n)&&n>=0)||
      values[0]!==values[1]+values[2]+values[3]||
      !Number.isSafeInteger(rank)||rank<1||!Number.isSafeInteger(time)) throw Error('Invalid stats');
    const date=new Date(time).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
    document.querySelector('#lc-total').textContent=values[0].toLocaleString();
    document.querySelector('#lc-rank').textContent='#'+rank.toLocaleString('en-US');
    counts.forEach((el,i)=>{
      el.textContent=values[i+1].toLocaleString();
      bars[i].style.flex=String(values[i+1]);
    });
    saved='Last checked '+date;
    status.textContent=saved;
  }
  try{render(JSON.parse(localStorage.getItem(key)))}catch{}
  async function refresh(){
    if(document.hidden||pending||Date.now()-lastCheck<interval)return;
    lastCheck=Date.now();
    pending=true;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),10000);
    try{
      const response=await fetch('https://leetcode-api-pied.vercel.app/user/bhuvanabburi',{
        signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'
      });
      if(!response.ok)throw Error('Unavailable');
      const user=await response.json();
      if(user.username!=='bhuvanabburi')throw Error('Unexpected profile');
      const rows=user.submitStats.acSubmissionNum;
      const values=['All','Easy','Medium','Hard'].map(level=>rows.find(r=>r.difficulty===level)?.count);
      const stats={values,rank:user.profile.ranking,time:Date.now()};
      render(stats);
      try{localStorage.setItem(key,JSON.stringify(stats))}catch{}
    }catch{
      status.textContent=saved+' · Refresh unavailable';
    }finally{
      clearTimeout(timeout);
      pending=false;
    }
  }
  refresh();
  setInterval(refresh,interval);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('online',()=>{lastCheck=0;refresh()});
}
setupLeetCode();

// Compact public fallback for first visits during API outages.
const initialCalendar={"start":"2025-12-21","length":370,"entries":[[39,6,2],[42,2,1],[44,1,1],[49,1,1],[50,3,1],[63,2,1],[158,6,2],[191,1,1],[193,1,1],[197,2,1],[211,3,1],[235,1,1],[239,5,2],[241,1,1],[242,2,1],[243,1,1],[244,1,1],[247,1,1],[249,1,1],[253,1,1],[255,1,1],[256,5,2],[257,6,2],[261,1,1],[297,2,1],[344,3,1],[353,7,2],[369,15,4]],"time":1798205583384};
function setupGitHub(){
  const el=id=>document.getElementById('gh-'+id);
  const grid=el('grid'),months=el('months'),scroll=grid.closest('.gh-scroll');
  const day=86400000, interval=900000;
  const dateLabel=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const monthLabel=new Intl.DateTimeFormat('en',{month:'short',timeZone:'UTC'});
  let selected, lastCheck=0, loading=false;
  function draw({start,length,entries}){
    const first=Date.parse(start),offset=new Date(first).getUTCDay();
    const weeks=Math.ceil((length+offset)/7);
    const days=Array.from({length},()=>[0,0]);
    for(const [i,n,level] of entries)days[i]=[n,level];
    const cells=document.createDocumentFragment(),labels=document.createDocumentFragment();
    let total=0,active=0,run=0,longest=0;
    days.forEach(([n,level],i)=>{
      total+=n;
      if(n)active++;
      run=n?run+1:0;
      longest=Math.max(longest,run);
      const date=first+i*day,week=Math.floor((i+offset)/7)+1;
      if(new Date(date).getUTCDate()===1 && week<=weeks-2){
        const label=document.createElement('div');
        label.style.gridColumn=week+' / span 3';
        label.textContent=monthLabel.format(date);
        labels.append(label);
      }
      const button=document.createElement('button');
      button.type='button';
      button.dataset.level=level;
      button.style.gridArea=((i+offset)%7+1)+' / '+week;
      button.tabIndex=-1;
      button.setAttribute('aria-label',dateLabel.format(date)+' · '+n+' contribution'+(n===1?'':'s'));
      cells.append(button);
    });
    el('total').textContent=total.toLocaleString();
    el('days').textContent=active;
    el('streak').textContent=longest+(longest===1?' day':' days');
    const focused=grid.contains(document.activeElement);
    const index=selected==null?length-1:Math.max(0,Math.min(length-1,(selected-first)/day));
    grid.parentElement.style.setProperty('--weeks',weeks);
    grid.replaceChildren(cells);
    months.replaceChildren(labels);
    function select(i,focus=false){
      const cell=grid.children[i];
      if(!cell)return;
      const old=grid.querySelector('[tabindex="0"]');
      if(old){old.tabIndex=-1;old.removeAttribute('aria-pressed')}
      selected=i===length-1?null:first+i*day;
      cell.tabIndex=0;
      cell.setAttribute('aria-pressed','true');
      el('detail').textContent=cell.getAttribute('aria-label');
      if(focus)cell.focus();
    }
    select(index,focused);
    if(selected==null)scroll.scrollLeft=scroll.scrollWidth;
    grid.onkeydown=e=>{
      const move={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];
      if(!move)return;
      e.preventDefault();
      select(Array.prototype.indexOf.call(grid.children,e.target)+move,true);
    };
    grid.onclick=e=>select(Array.prototype.indexOf.call(grid.children,e.target));
    grid.onpointerover=e=>{
      if(e.target.matches('button'))el('detail').textContent=e.target.getAttribute('aria-label');
    };
    grid.onpointerleave=()=>{el('detail').textContent=grid.querySelector('[tabindex="0"]').getAttribute('aria-label')};
  }
  function keepDayVisible(){
    const current=grid.querySelector('[tabindex="0"]');
    if(!current)return;
    const box=current.getBoundingClientRect(),view=scroll.getBoundingClientRect();
    if(box.right>view.right-4)scroll.scrollLeft+=box.right-view.right+4;
    if(box.left<view.left+4)scroll.scrollLeft-=view.left-box.left+4;
  }
  window.addEventListener('resize',keepDayVisible);
  function validate(data){
    if(data.username!=='Abburibhuvan' && data.login!=='Abburibhuvan')throw Error('Profile mismatch');
    return data;
  }
  const sources=[
    {name:'Repos',url:'https://api.github.com/users/Abburibhuvan',fallback:{value:14,time:initialCalendar.time},
      parse:data=>{
        const value=validate(data).public_repos;
        if(!Number.isSafeInteger(value)||value<0)throw Error('Invalid repository count');
        return {value,time:Date.now()};
      },show:data=>{el('repos').textContent=data.value}},
    {name:'Calendar',url:'https://github-contributions-api.jogruber.de/v4/Abburibhuvan?y=last',fallback:initialCalendar,
      parse:({contributions:rows,total})=>{
        if(!Array.isArray(rows)||rows.length<365||rows.length>373)throw Error('Incomplete calendar');
        const start=rows[0].date;
        let sum=0;
        const entries=[];
        rows.forEach(({date,count,level},i)=>{
          if(Date.parse(date)!==Date.parse(start)+i*day||!Number.isSafeInteger(count)||count<0||
             !Number.isInteger(level)||level<0||level>4)throw Error('Invalid day');
          sum+=count;
          if(count)entries.push([i,count,level]);
        });
        if(sum!==total.lastYear)throw Error('Inconsistent total');
        return {start,length:rows.length,entries,time:Date.now()};
      },show:draw}
  ];
  for(const source of sources){
    source.key='github:Abburibhuvan:'+source.name;
    source.data=source.fallback;
    try{
      const saved=JSON.parse(localStorage.getItem(source.key));
      if(saved?.time>source.data.time)source.data=saved;
    }catch{}
    source.show(source.data);
  }
  async function update(source){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
    try{
      const r=await fetch(source.url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!r.ok)throw Error('Unavailable');
      const next=source.parse(await r.json());
      source.show(next);
      source.data=next;
      try{localStorage.setItem(source.key,JSON.stringify(next))}catch{}
      return true;
    }catch{return false}
    finally{clearTimeout(timer)}
  }
  const stamp=t=>new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
  async function refresh(){
    if(document.hidden||loading||Date.now()-lastCheck<interval)return;
    loading=true;
    lastCheck=Date.now();
    const ok=await Promise.all(sources.map(update));
    el('status').textContent=ok.every(Boolean)?'Last checked '+stamp(Date.now())+' · Checks every 15 minutes':
      sources.map((s,i)=>s.name+(ok[i]?' checked ':' unavailable, showing data from ')+stamp(s.data.time)).join(' · ');
    loading=false;
  }
  refresh();
  setInterval(refresh,60000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('online',()=>{lastCheck=0;refresh()});
}
setupGitHub();
