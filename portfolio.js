const $ = (selector) => document.querySelector(selector);
const pages = [...document.querySelectorAll('.page')];
const layouts = [...document.querySelectorAll('[data-layout]')];
const viewer = $('#viewer');
const video = $('#film');
const zoom = $('.zoom');
const image = $('.zoom img');
const originalTitle = document.title;
let previousPage;
let fromWork;
const savedPositions = {};
function route() {
  const next = pages.find(el => el.id === location.hash.slice(1)) || $('#work');
  if (viewer.open) viewer.close();
  if (next === previousPage) {
    if (location.hash === '#content') $('#content').focus();
    else window.scrollTo(0,0);
    return;
  }
  pages.forEach(el => el.hidden = el !== next);
  const about = next.id === 'about';
  $('#about-link').removeAttribute('aria-current');
  $('#work-link').removeAttribute('aria-current');
  $(about ? '#about-link' : '#work-link').setAttribute('aria-current', 'page');
  document.title = next.id === 'work' ? originalTitle : (about ? 'About' : next.querySelector('h1').textContent) + ' — Yiling Chen';
  const restore = next.id === 'work' && fromWork && previousPage && previousPage.id === fromWork;
  const focus = restore ? document.querySelector('.item[href="#'+fromWork+'"]') : $('#content');
  if (previousPage) focus.focus({preventScroll:true});
  window.scrollTo(0,restore ? savedPositions.work || 0 : 0);
  previousPage = next;
  if (next.id === 'work') fromWork = undefined;
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click',e=>{
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if(link.classList.contains('item')){
    savedPositions.work = window.scrollY;
    fromWork = link.hash.slice(1);
  } else if(link.closest('.top') || link.closest('footer')) fromWork = undefined;
  if (link.hash === '#content') { $('#content').focus(); return; }
  if (location.hash !== link.hash) history.pushState(null,'',link.hash);
  route();
}));
window.addEventListener('popstate', route);
window.addEventListener('hashchange', () => {
  if (previousPage.id !== (location.hash.slice(1) || 'work')) route();
});
route();
layouts.forEach(button=>button.addEventListener('click',()=>{
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('.gallery').dataset.display=button.dataset.layout;
}));
function showViewer(title, source) {
  $('#dialog-heading').textContent = title;
  video.hidden = $('#film-note').hidden = !!source;
  zoom.hidden = !source;
  if(source) {
    image.src = source.src;
    image.alt = source.alt;
    zoom.classList.remove('big');
  }
  viewer.showModal();
  viewer.scrollTop=0;
  zoom.scrollTop=zoom.scrollLeft=0;
  if (!source) video.play().catch(()=>{});
}
document.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>showViewer('CleanHands · Project film')));
document.querySelectorAll('.enlarge').forEach(b=>b.addEventListener('click',()=>showViewer(b.closest('article').querySelector('h1').textContent,b.querySelector('img'))));
$('[data-sketch]').addEventListener('click',()=>$('#mouse .enlarge').click());
$('.close').addEventListener('click',()=>viewer.close());
viewer.addEventListener('close',()=>video.pause());
viewer.addEventListener('click',e=>{
  if(e.target!==viewer) return;
  const r=viewer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) viewer.close();
});
image.addEventListener('click',e=>{
  const fractionX=e.offsetX/image.clientWidth, fractionY=e.offsetY/image.clientHeight;
  zoom.classList.toggle('big');
  zoom.scrollTop = image.clientHeight*fractionY - zoom.clientHeight/2;
  zoom.scrollLeft = image.clientWidth*fractionX - zoom.clientWidth/2;
});
