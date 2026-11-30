'use strict';
window.WorkshopPlayer=class{
 constructor(slides,original){this.slides=slides;this.original=original;this.page=1;this.mode='guide';this.timer=null;this.full=false;this.zoom=1;this.loadToken=0;this.pointers=new Set();this.$=id=>document.getElementById(id);}
 init(){
  try{const saved=JSON.parse(sessionStorage.getItem('workshop-player-v2')||'null');if(saved&&['guide','original'].includes(saved.mode)&&saved.page>=1&&saved.page<=80){this.mode=saved.mode;this.page=saved.page;}}catch{}
  this.$('deck-mode').value=this.mode;
  for(const id of ['prev','p-prev'])this.$(id).onclick=()=>this.show(this.page-1);
  for(const id of ['next','p-next'])this.$(id).onclick=()=>this.show(this.page+1);
  for(const id of ['page-number','p-page'])this.$(id).oninput=e=>{if(e.target.value)this.show(e.target.value);};
  for(const id of ['autoplay','p-play'])this.$(id).onclick=()=>this.togglePlay();
  this.$('interval').onchange=()=>{if(this.timer){this.stop();this.togglePlay();}};
  this.$('slide-search').oninput=()=>this.renderList();
  this.$('deck-mode').onchange=e=>this.setMode(e.target.value,1);
  this.$('fullscreen').onclick=()=>this.enter();this.$('window-mode').onclick=()=>this.enter(true);this.$('p-exit').onclick=()=>this.exit();
  this.$('p-thumbs').onclick=()=>this.toggleThumbs();
  this.$('p-zoom').onclick=()=>{this.zoom=this.zoom===1?1.5:this.zoom===1.5?2:1;this.applyZoom();this.reveal();};
  this.$('p-retry').onclick=()=>this.loadImage(true);
  this.$('player-shell').addEventListener('pointermove',()=>this.reveal());
  this.$('player-shell').addEventListener('focusin',()=>this.reveal());
  this.$('player-shell').addEventListener('click',e=>{if(!e.target.closest('button,input,select,a'))this.reveal();});
  document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement===this.$('player-shell'))this.activate();else if(this.full&&!this.$('player-shell').classList.contains('fallback-fullscreen'))this.deactivate();});
  document.addEventListener('keydown',e=>this.onKey(e));
  document.addEventListener('click',e=>{const a=e.target.closest('[data-page]');if(a)this.setMode('guide',Number(a.dataset.page));});
  this.$('stage').addEventListener('pointerdown',e=>this.touchStart(e));
  this.$('stage').addEventListener('pointerup',e=>this.touchEnd(e));
  this.$('stage').addEventListener('pointercancel',e=>this.touchCancel(e));
  this.resizeObserver=new ResizeObserver(()=>this.applyZoom());this.resizeObserver.observe(this.$('stage'));
  this.show(this.page);
 }
 touchStart(e){if(e.pointerType!=='touch')return;this.pointers.add(e.pointerId);if(this.pointers.size===1&&this.zoom===1)this.swipe={x:e.clientX,y:e.clientY};else this.swipe=null;}
 touchEnd(e){if(e.pointerType!=='touch')return;const s=this.swipe;this.pointers.delete(e.pointerId);this.swipe=null;if(s&&this.zoom===1&&this.pointers.size===0){const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)this.show(this.page+(dx<0?1:-1));}}
 touchCancel(e){this.pointers.delete(e.pointerId);this.swipe=null;}
 chapter(i){return i<=6?'開場':i<=16?'備課':i<=24?'科學探究':i<=34?'CER':i===35?'休息':i<=38?'教材':i<=45?'查證':i<=55?'素養評量':i<=60?'技能與行動':'延伸工具庫';}
 esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 title(){return this.mode==='original'?this.original[this.page-1]:this.slides[this.page-1].title;}
 imagePath(page=this.page){return this.mode==='original'?'assets/original/'+String(page).padStart(2,'0')+'.jpg':'assets/slides/'+String(page).padStart(2,'0')+'.webp';}
 setMode(mode,page){this.stop();this.mode=mode==='original'?'original':'guide';this.$('deck-mode').value=this.mode;this.show(page);}
 show(n){this.page=Math.max(1,Math.min(80,Math.floor(Number(n))||1));this.zoom=1;this.swipe=null;this.pointers.clear();
  for(const id of ['page-number','p-page'])this.$(id).value=this.page;
  for(const id of ['prev','p-prev'])this.$(id).disabled=this.page===1;
  for(const id of ['next','p-next'])this.$(id).disabled=this.page===80;
  this.$('slide-status').textContent=(this.mode==='original'?'原版2026-09-24':'新版圖文簡報')+' · '+this.page+' / 80';
  this.$('p-caption').textContent=String(this.page).padStart(2,'0')+' / 80 · '+this.title();
  this.$('list-label').textContent=this.mode==='original'?'原版簡報頁碼':'新版簡報章節與頁碼';
  this.loadImage();this.renderList();this.renderTranscript();this.reveal();
  try{sessionStorage.setItem('workshop-player-v2',JSON.stringify({mode:this.mode,page:this.page}));}catch{}
  if(this.page===80)this.stop();
 }
 loadImage(retry=false){const token=++this.loadToken;const img=this.$('slide-image');this.$('image-message').hidden=false;this.$('loading-text').textContent='正在載入第 '+this.page+' 頁…';this.$('p-retry').hidden=true;img.style.visibility='hidden';
  img.alt=(this.mode==='original'?'原版':'新版')+'第'+this.page+'頁：'+this.title();
  img.onload=()=>{if(token!==this.loadToken)return;img.style.visibility='visible';this.$('image-message').hidden=true;this.applyZoom();for(const k of [this.page-1,this.page+1])if(k>=1&&k<=80){const pre=new Image();pre.src=this.imagePath(k);}};
  img.onerror=()=>{if(token!==this.loadToken)return;this.$('loading-text').textContent='第 '+this.page+' 頁圖片暫時無法載入，請重試或使用文字稿。';this.$('p-retry').hidden=false;this.stop();};
  img.src=this.imagePath()+(retry?'?retry='+Date.now():'');
 }
 renderList(){const q=this.$('slide-search').value.trim().toLowerCase();let last='';const rows=this.mode==='original'?this.original.map((title,i)=>({page:i+1,title,body:''})):this.slides;
  const filtered=rows.filter(r=>(r.title+' '+r.body).toLowerCase().includes(q));
  this.$('slide-list').innerHTML=filtered.map(r=>{const label=this.mode==='original'?'原版簡報':this.chapter(r.page);const head=last!==label?'<div class="chapter-label">'+this.esc(label)+'</div>':'';last=label;return head+'<button class="slide-item '+(r.page===this.page?'active':'')+'" data-jump="'+r.page+'" '+(r.page===this.page?'aria-current="true"':'')+'><img loading="lazy" src="'+this.imagePath(r.page)+'" alt=""><span>'+String(r.page).padStart(2,'0')+' '+this.esc(r.title)+'</span></button>';}).join('')||'<p>找不到符合的頁面。</p>';
  this.$('slide-list').querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>this.show(Number(b.dataset.jump)));
  this.$('thumb-grid').innerHTML=rows.map(r=>'<button data-thumb="'+r.page+'" '+(r.page===this.page?'aria-current="true"':'')+'><img loading="lazy" src="'+this.imagePath(r.page)+'" alt=""><span>'+String(r.page).padStart(2,'0')+' '+this.esc(r.title)+'</span></button>').join('');
  this.$('thumb-grid').querySelectorAll('[data-thumb]').forEach(b=>b.onclick=()=>{this.show(Number(b.dataset.thumb));this.toggleThumbs(false);});
 }
 renderTranscript(){const r=this.slides[this.page-1];if(this.mode==='guide'){
  this.$('transcript-title').textContent='第'+this.page+'頁文字稿、來源與追問';
  this.$('transcript-body').textContent=r.body;
  this.$('slide-detail').innerHTML='<strong>想一想：</strong>'+this.esc(r.question)+'<br><small>來源：'+r.sources.map(s=>'<a href="#src-'+s+'">'+this.esc(s)+'</a>').join('、')+' · '+(this.page>60?'延伸查閱':'建議 '+r.minutes+' 分鐘')+'</small>'+([16,34,45,55].includes(this.page)?'<br><a href="#workbook">進入對應實作學習單 →</a>':'');
 this.$('slide-detail').insertAdjacentHTML('beforeend','<details class="transcript"><summary>本頁講師備忘</summary><p>'+this.esc(r.notes)+'</p></details><details class="transcript"><summary>本頁可複製提示詞：'+this.esc(r.prompt_title)+'</summary><pre id="current-prompt">'+this.esc(r.classroom_prompt)+'</pre><button id="copy-page-prompt">複製本頁提示詞</button><span id="copy-page-status" role="status"></span></details>');
 this.$('copy-page-prompt').onclick=async()=>{try{await navigator.clipboard.writeText(r.classroom_prompt);this.$('copy-page-status').textContent=' 已複製';}catch{const range=document.createRange();range.selectNodeContents(this.$('current-prompt'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);this.$('copy-page-status').textContent=' 請按Ctrl+C或長按複製';}};
 }else{this.$('transcript-title').textContent='原版第'+this.page+'頁說明';this.$('transcript-body').textContent=this.original[this.page-1]+'。此為2026-09-24原版，與新版頁序不同；請使用原版下載檔。';this.$('slide-detail').textContent='原版2026-09-24 · '+this.page+' / 80';}}
 togglePlay(){if(this.timer){this.stop();return;}if(this.page===80)this.show(1);for(const id of ['autoplay','p-play'])this.$(id).textContent='暫停播放';this.timer=setInterval(()=>this.show(this.page+1),Number(this.$('interval').value)*1000);}
 stop(){clearInterval(this.timer);this.timer=null;for(const id of ['autoplay','p-play'])this.$(id).textContent='自動播放';}
 async enter(forceWindow=false){if(this.full)return;this.previousFocus=document.activeElement;try{if(forceWindow||!this.$('player-shell').requestFullscreen)throw Error('not supported');await this.$('player-shell').requestFullscreen();this.activate();}catch{this.$('player-shell').classList.add('fallback-fullscreen');this.activate();}}
 activate(){this.full=true;document.body.classList.add('presentation-open');this.$('player-shell').classList.add('is-presenting');this.$('player-shell').setAttribute('role','dialog');this.$('player-shell').setAttribute('aria-modal','true');this.$('player-shell').focus({preventScroll:true});this.applyZoom();this.reveal();}
 async exit(){this.stop();if(document.fullscreenElement===this.$('player-shell'))try{await document.exitFullscreen();}catch{}this.deactivate();}
 deactivate(){this.full=false;clearTimeout(this.hideTimer);document.body.classList.remove('presentation-open');this.$('player-shell').classList.remove('is-presenting','fallback-fullscreen','controls-hidden');this.$('player-shell').removeAttribute('role');this.$('player-shell').removeAttribute('aria-modal');this.toggleThumbs(false);this.zoom=1;this.applyZoom();this.previousFocus?.focus({preventScroll:true});}
 reveal(){if(!this.full)return;this.$('player-shell').classList.remove('controls-hidden');clearTimeout(this.hideTimer);this.hideTimer=setTimeout(()=>{if(!this.$('presentation-controls').contains(document.activeElement)&&this.$('thumb-panel').hidden&&this.zoom===1)this.$('player-shell').classList.add('controls-hidden');},2600);}
 toggleThumbs(force){const panel=this.$('thumb-panel');const open=force===undefined?panel.hidden:force;panel.hidden=!open;this.$('p-thumbs').setAttribute('aria-expanded',String(open));this.reveal();}
 applyZoom(){const viewport=this.$('slide-content');const surface=this.$('image-surface');if(!viewport||!surface)return;const img=this.$('slide-image'),vw=viewport.clientWidth,vh=viewport.clientHeight,iw=img.naturalWidth||1600,ih=img.naturalHeight||900,fit=Math.min(vw/iw,vh/ih);const width=Math.max(1,vw,iw*fit*this.zoom),height=Math.max(1,vh,ih*fit*this.zoom);surface.style.width=width+'px';surface.style.height=height+'px';if(this.lastZoom!==this.zoom){viewport.scrollLeft=(width-vw)/2;viewport.scrollTop=(height-vh)/2;this.lastZoom=this.zoom;}this.$('stage').style.touchAction=this.zoom===1?'pan-y pinch-zoom':'auto';this.$('p-zoom').textContent='放大 '+Math.round(this.zoom*100)+'%';this.$('p-zoom').setAttribute('aria-label','調整圖片放大倍率，目前'+Math.round(this.zoom*100)+'%');}
 onKey(e){const editing=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);if(this.full&&e.key==='Escape'){if(this.$('player-shell').classList.contains('fallback-fullscreen'))e.preventDefault();this.exit();return;}if(this.full&&e.key==='Tab'){const nodes=[...this.$('player-shell').querySelectorAll('button,input,[tabindex="0"]')].filter(n=>!n.disabled&&n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===this.$('player-shell'))){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}this.reveal();return;}if(editing)return;if(this.full||this.$('player-shell').contains(document.activeElement)){if(e.key==='ArrowRight'){e.preventDefault();this.show(this.page+1);}if(e.key==='ArrowLeft'){e.preventDefault();this.show(this.page-1);}if(e.key==='Home'){e.preventDefault();this.show(1);}if(e.key==='End'){e.preventDefault();this.show(80);}this.reveal();}}
};