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
