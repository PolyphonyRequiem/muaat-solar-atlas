const $ = selector => document.querySelector(selector);
const frames = [...document.querySelectorAll('figure')];
const positions = frames.map(f => f.dataset.pos.split(' ').map(Number));
const chapters = [...document.querySelectorAll('h2')];
const mode = matchMedia('(prefers-reduced-motion: reduce), (max-height: 520px)');
const wide = matchMedia('(min-width: 900px)');
const button = $('button');
let still = false;
let stops, parts, live;
function layout(){
  live = !still && !mode.matches;
  document.documentElement.classList.toggle('live',live);
  button.hidden = mode.matches;
  button.textContent = still ? 'Scroll view' : 'Still view';
  const line = live && !wide.matches ? $('#stage').getBoundingClientRect().bottom + 100 : innerHeight * .42;
  const stop = node => node.getBoundingClientRect().top + scrollY - line;
  stops = frames.map(stop);
  parts = chapters.map(stop);
  draw();
}
function draw(){
  const part = Math.max(1,parts.filter(y=>y<=scrollY).length);
  const label = `${part} of 5`;
  if ($('summary span').textContent !== label) $('summary span').textContent = label;
  if (!live) return;
  const i = Math.max(0,stops.findLastIndex(y=>y<=scrollY));
  const j = Math.min(i+1,frames.length-1);
  const span = Math.min(155,stops[j]-Math.max(0,stops[i]));
  const t = span ? Math.max(0,1-(stops[j]-scrollY)/span) : 0;
  const [x,y,k] = positions[i].map((a,n)=>a+(positions[j][n]-a)*t);
  $('#disc').setAttribute('transform',`translate(${x} ${y}) scale(${k})`);
  for(const [node,index,alpha] of [[$('#before'),i,1-t],[$('#after'),j,t]]){
    node.setAttribute('href','#a'+index);
    node.style.opacity = alpha;
  }
}
function change(){
  const anchor = [...document.querySelectorAll('article > :not(figure)')].find(n=>n.getBoundingClientRect().bottom>parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
  const moved = scrollY>0;
  layout();
  if(moved) anchor?.scrollIntoView();
}
button.onclick=()=>{still=!still;change()};
document.addEventListener('click',e=>{if(!e.target.closest('summary')) $('details').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape') $('details').open=false});
mode.onchange=change;
addEventListener('resize',layout);
addEventListener('scroll',draw,{passive:true});
layout();
