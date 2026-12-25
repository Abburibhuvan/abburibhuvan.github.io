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
