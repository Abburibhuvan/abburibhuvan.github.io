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
const sections=[...document.querySelectorAll('section')];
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
// Replace this generated text resume with a PDF link if desired.
document.querySelector('#resume').onclick=()=>{
  const lines=['ABBURI BHUVAN',document.querySelector('.intro h2').innerText.replace(/\n/g,' '),
    'bhuvanabburi@gmail.com',...[...document.querySelectorAll('.social a')].slice(0,2).map(a=>a.href),
    '', 'EDUCATION AND EXPERIENCE'];
  for(const entry of document.querySelectorAll('.timeline > div')){
    lines.push(...Array.from(entry.children,el=>el.textContent),'');
  }
  lines.push('SKILLS');
  for(const group of document.querySelectorAll('.groups div'))lines.push(group.innerText.replace(/\n+/g,' — '));
  lines.push('','PROJECTS');
  for(const card of document.querySelectorAll('article')){
    lines.push(card.querySelector('h3').textContent,card.querySelector('p').textContent,
      card.querySelector('small').textContent,card.querySelector('a').href,'');
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download='Abburi-Bhuvan-Resume.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};

// Seeded landscape, drawn once at double resolution.
function landscape(){
  const ctx=document.querySelector('#art').getContext('2d');
  ctx.scale(2,2);
  let seed=127;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function disk(x,y,r,c){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
  }
  function shape(path,c){ctx.fillStyle=c;ctx.fill(new Path2D(path))}
  function line(path,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(path))}
  const ink='#112739',cream='#ffeed2',orange='#ff7135';
  ctx.save();
  disk(300,300,257,'#ffe8c8');ctx.clip();
  const sky=ctx.createLinearGradient(0,40,0,330);
  sky.addColorStop(0,'#ffefd9');sky.addColorStop(1,'#ffbf83');
  ctx.fillStyle=sky;ctx.fillRect(0,0,600,600);
  disk(344,181,94,orange);
  for(let i=0;i<24;i++){
    const x=rand()*600,y=100+rand()*155;
    ctx.fillStyle='#fff4db99';ctx.fillRect(x,y,20+rand()*110,rand()*2);
  }
  // Subdivide each ridge into irregular rock edges.
  function edge(x,y,X,Y,d){
    if(X-x<2){ctx.lineTo(X,Y);return}
    const m=(x+X)/2,n=(y+Y)/2+(rand()-.5)*d;
    edge(x,y,m,n,d*.62);edge(m,n,X,Y,d*.62);
  }
  function ridge(points,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,600);
    let x=0,y=points[0];ctx.lineTo(x,y);
    for(let i=1;i<points.length;i+=2){
      edge(x,y,points[i],points[i+1],Math.min(34,(points[i]-x)*.55));
      x=points[i];y=points[i+1];
    }
    ctx.lineTo(600,600);ctx.fill();
  }
  ridge([255,110,218,179,251,298,175,370,241,443,194,600,247],'#e69462');
  ridge([265,129,199,210,287,290,243,353,293,475,187,600,255],'#b67253');
  ridge([320,110,267,169,230,244,148,275,199,297,208,369,293,418,245,468,273,600,218],'#47586a');
  shape('M97 280L169 230 244 148 231 199 214 211 209 231 175 249 147 291Z','#e18d56');
  shape('M167 234L244 148 276 202 296 208 316 238 280 216 262 193 261 207 243 174 223 209 225 190 200 220 205 207Z',cream);
  shape('M244 158L222 241 182 289 215 228Z M253 185L269 246 291 269 264 217Z M298 220L360 292 315 264Z','#314456');
  ridge([266,62,235,170,310,257,265,340,328,439,260,506,209,600,241],'#354f61');
  ridge([281,137,321,228,308,314,360,398,322,485,294,600,247],'#607782');
  function pine(x,y,h,c){
    ctx.save();ctx.translate(x,y);ctx.scale(h/100,h/100);
    ctx.fillStyle=c;ctx.fillRect(-1.3,-96,2.6,96);
    for(let k=0;k<16;k++){
      const b=-100+k*4.8,w=2+k*.91;
      for(const sign of [-1,1]){
        const tip=sign*w*(.6+rand()*.65);
        shape('M0 '+b+' l'+tip+' '+(12+rand()*6)+' l'+(-tip*.5)+' -2 2 3 L0 '+(b+13)+'Z',c);
      }
    }
    ctx.restore();
  }
  const shore=x=>365-Math.abs(x-316)*.29+6*Math.sin(x*.043);
  for(let x=0;x<600;x+=2)pine(x,shore(x)+12,14+rand()*(14+Math.abs(x-316)*.12),'#244456');
  ctx.fillStyle='#244456';
  for(let x=0;x<600;x++)ctx.fillRect(x,shore(x)+6,1.1,300);
  shape('M0 363H600V600H0Z','#eeb17c');
  shape('M0 365H600V600H0Z','#ffdb9f');
  for(let i=0;i<480;i++){
    ctx.fillStyle=rand()<.5?'#fff2c9':'#eb976a';
    ctx.fillRect(100+rand()*390,365+rand()*190,rand()*46,rand()*2);
  }
  shape('M0 294Q200 336 289 372C322 387 123 392 291 419S386 463 170 521L0 600Z','#193949');
  shape('M600 290L353 365Q301 373 386 381C547 397 280 404 370 426S429 466 250 560L600 600Z','#234457');
  for(let i=0;i<175;i++){
    const x=rand()*600;
    if(x<236||x>401)pine(x,399+rand()*12,15+rand()*Math.abs(x-320)*.46,ink);
  }
  ridge([383,127,393,204,437,266,461,327,517,465,436,600,384],ink);
  ctx.restore();
  for(const [x,y,h] of [[96,416,166],[125,442,202],[161,457,140],[190,461,103],[466,448,134],[501,425,215],[532,393,151]])pine(x,y,h,ink);
  for(const [x,y,z] of [[141,142,1],[183,117,.72],[204,142,.5],[449,162,.7],[472,141,.45]]){
    ctx.save();ctx.translate(x,y);ctx.scale(z,z);
    shape('M-19 -7Q-6 -7 0 0Q6 -12 22 -12Q7 -8 1 5Q-6 -3 -19 -7',ink);ctx.restore();
  }
  // Fine print grain.
  const pixels=ctx.getImageData(0,0,1200,1200),data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const noise=(rand()-.5)*24;
    for(let j=0;j<3;j++)data[i+j]+=noise;
  }
  ctx.putImageData(pixels,0,0);
  line('M40 222A272 272 0 0 1 489 104M560 378A272 272 0 0 1 113 497','#9a9589');
  disk(489,104,5,orange);disk(113,497,5,orange);
  for(const [x,y] of [[67,111],[542,178],[503,506],[29,394]])line('M'+(x-7)+' '+y+'h14m-7 -7v14','#cb622d',1.8);
}
landscape();

