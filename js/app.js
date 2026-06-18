/* =====================================================================
   app.js — Logika utama FORGE Disiplin Harian
   ===================================================================== */

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

const SVG_CHECK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
const SVG_PLAY  = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
const ICONS = {
  sunrise:'<path d="M12 2v8M4.9 11.5l1.4 1.4M17.7 12.9l1.4-1.4M2 18h20M5 22h14M12 2 9 6h6z"/><path d="M8 18a4 4 0 0 1 8 0"/>',
  utensils:'<path d="M3 2v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2M5 2v9M11 2v20M17 2c-1.5 0-3 1-3 4v6h3"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  dumbbell:'<path d="m6.5 6.5 11 11M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4M7 17l-5 5M17 7l5-5"/>',
  flame:'<path d="M12 2c1 3 4 4 4 8a4 4 0 0 1-8 0c0-1 .5-2 1-2.5C9 9 8 11 8 13a4 4 0 0 0 8 0c0-4-3-6-4-11Z"/>',
  leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/>',
};
const DAYS = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

/* ---------- tanggal & storage ---------- */
const today  = new Date();
const dayKey = today.toISOString().slice(0,10);
const STORE  = 'forge-' + dayKey;
const STREAK = 'forge-streak';
const HIST   = 'forge-history';
const THEME  = 'forge-theme';
let state = JSON.parse(localStorage.getItem(STORE) || '{}');

const isWorkoutDay = Object.prototype.hasOwnProperty.call(DATA.workouts, today.getDay());

/* ===================================================================
   TEMA (dark / light)
   =================================================================== */
function applyTheme(t){
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem(THEME, t);
  const meta = document.querySelector('meta[name=theme-color]');
  if(meta) meta.content = (t==='dark') ? '#070A12' : '#F4F2EC';
  const icon = $('#themeIcon');
  if(icon){
    icon.innerHTML = (t==='dark')
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M5 5l1.5 1.5M17.5 17.5 19 19M2 12h2M20 12h2M5 19l1.5-1.5M17.5 6.5 19 5"/>'
      : '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>';
  }
}
applyTheme(localStorage.getItem(THEME) || 'dark');
$('#themeToggle').onclick = () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur==='dark' ? 'light' : 'dark');
};

/* ===================================================================
   SUSUN BAGIAN HARI INI
   =================================================================== */
function buildSections(){
  const pagi  = DATA.daily.find(d=>d.id==='pagi');
  const makan = DATA.daily.find(d=>d.id==='makan');
  const tidur = DATA.daily.find(d=>d.id==='tidur');
  const s = [];
  if(pagi)  s.push({ ...pagi,  daily:true });
  if(makan) s.push({ ...makan, daily:true });
  if(isWorkoutDay){
    const w = DATA.workouts[today.getDay()];
    s.push({ id:'latihan', daily:false, title:'Latihan · '+w.name, accent:w.accent, icon:w.icon||'dumbbell',
      sub:DAYS[today.getDay()]+' · upper/lower split', items:w.items });
  } else {
    s.push({ id:'rest', daily:false, title:DATA.rest.name, accent:DATA.rest.accent, icon:DATA.rest.icon||'leaf',
      sub:DATA.rest.sub, items:DATA.rest.items });
  }
  if(tidur) s.push({ ...tidur, daily:true });
  return s;
}
const SECTIONS = buildSections();
const allKeys = [];
SECTIONS.forEach(sec => sec.items.forEach((_,i)=> allKeys.push(sec.id+'-'+i)));

/* ===================================================================
   RENDER — TAB HARI INI
   =================================================================== */
const board = $('#board');
function render(){
  board.innerHTML = '';
  SECTIONS.forEach((sec, si)=>{
    const total = sec.items.length;
    const done  = sec.items.filter((_,i)=> state[sec.id+'-'+i]).length;
    const pct   = Math.round(done/total*100);
    const badge = sec.daily
      ? '<span class="mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded" style="background:var(--surface2);color:var(--muted)">tiap hari</span>'
      : '<span class="mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded" style="background:var(--gold-soft);color:var(--gold)">terjadwal</span>';

    const det = document.createElement('details');
    det.open = true;
    det.className = 'card overflow-hidden fade-up';
    det.style.animationDelay = (.08 + si*.06)+'s';
    det.innerHTML = `
      <summary class="list-none cursor-pointer select-none p-4 flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl grid place-items-center flex-none" style="background:var(--surface2)">
          <svg class="accent-${sec.accent}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[sec.icon]||ICONS.flame}</svg>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="display text-2xl leading-none">${sec.title}</h2>
            ${badge}
            <span class="mono text-[11px] text-faint">${done}/${total}</span>
          </div>
          <p class="text-[12px] text-muted mt-1">${sec.sub}</p>
        </div>
        <svg class="chev text-faint" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </summary>
      <div class="px-4 pb-4">
        <div class="seg mb-3"><span class="bar-${sec.accent}" style="width:${pct}%"></span></div>
        <div class="space-y-1" id="items-${sec.id}"></div>
      </div>`;
    board.appendChild(det);

    const box = det.querySelector('#items-'+sec.id);
    sec.items.forEach((item,i)=>{
      const key = sec.id+'-'+i;
      const on  = !!state[key];
      const txt = (typeof item==='string') ? item : item.t;
      const hasVid = (typeof item==='object');
      const row = document.createElement('div');
      row.className = 'row flex items-center gap-3 py-2 px-1 rounded-lg ' + (on?'done':'');
      let vidBtn = '';
      if(hasVid){
        if(item.videoUrl)      vidBtn = `<button class="vbtn" data-play="1">${SVG_PLAY} Tutorial</button>`;
        else if(item.search)   vidBtn = `<a class="vbtn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(item.search)}">${SVG_PLAY} Cari</a>`;
      }
      row.innerHTML = `
        <div class="tick">${SVG_CHECK}</div>
        <span class="label text-[14px] leading-snug flex-1 cursor-pointer">${txt}</span>
        ${vidBtn}`;
      row.querySelector('.tick').onclick  = (e)=>{ toggle(key); e.currentTarget.classList.add('pop'); setTimeout(()=>e.currentTarget.classList.remove('pop'),400); };
      row.querySelector('.label').onclick = ()=> toggle(key);
      const pb = row.querySelector('[data-play]');
      if(pb) pb.onclick = ()=> openVideo(txt, item.videoUrl);
      box.appendChild(row);
    });
  });
  updateProgress();
}
function toggle(key){ state[key] = !state[key]; save(); render(); }
function save(){ localStorage.setItem(STORE, JSON.stringify(state)); }

/* ---------- progress + simpan history ---------- */
let lastPct = 0;
function updateProgress(){
  const done = allKeys.filter(k=>state[k]).length;
  const pct  = Math.round(done/allKeys.length*100);
  const C = 207.3;
  const ring = $('#ringFill');
  ring.style.strokeDashoffset = C - (C*pct/100);
  ring.style.stroke = pct===100 ? 'var(--sage)' : 'var(--gold)';
  $('#ringPct').textContent = pct+'%';

  const hist = JSON.parse(localStorage.getItem(HIST) || '{}');
  hist[dayKey] = { pct, done, total:allKeys.length, workout:isWorkoutDay?DATA.workouts[today.getDay()].name:null };
  localStorage.setItem(HIST, JSON.stringify(hist));

  if(pct===100 && lastPct<100) celebrate();
  lastPct = pct;
  handleStreak(pct===100);
}
function handleStreak(complete){
  let data = JSON.parse(localStorage.getItem(STREAK) || '{"count":0,"last":null}');
  const y = new Date(today); y.setDate(y.getDate()-1);
  const yKey = y.toISOString().slice(0,10);
  if(complete && data.last!==dayKey){
    data.count = (data.last===yKey) ? data.count+1 : 1; data.last = dayKey;
    localStorage.setItem(STREAK, JSON.stringify(data));
  }
  if(!complete && data.last===dayKey){
    data.count = Math.max(0, data.count-1);
    data.last  = data.count>0 ? yKey : null;
    localStorage.setItem(STREAK, JSON.stringify(data));
  }
  $('#streakNum').textContent = data.count;
  if(complete){ const f=$('#flameIcon'); f.classList.add('pop'); setTimeout(()=>f.classList.remove('pop'),400); }
}

/* ---------- confetti saat 100% ---------- */
function celebrate(){
  const colors = ['#E0A526','#F4C657','#5B8C6E','#3B82F6','#F5F1E6'];
  for(let i=0;i<70;i++){
    const c = document.createElement('div');
    c.className='confetti';
    c.style.left = Math.random()*100+'vw';
    c.style.background = colors[i%colors.length];
    c.style.transform = `rotate(${Math.random()*360}deg)`;
    document.body.appendChild(c);
    const dur = 1400 + Math.random()*1400;
    c.animate([
      { transform:`translateY(-20px) rotate(0)`, opacity:1 },
      { transform:`translateY(${window.innerHeight+40}px) rotate(${720+Math.random()*360}deg)`, opacity:.9 }
    ], { duration:dur, easing:'cubic-bezier(.2,.6,.4,1)' }).onfinish = ()=> c.remove();
  }
}

/* ===================================================================
   VIDEO MODAL
   =================================================================== */
const vmodal = $('#vmodal');
function openVideo(title, url){
  $('#vmodalTitle').textContent = title;
  const f = $('#vmodalFrame');
  const isFile = /\.(mp4|webm|ogg)$/i.test(url);
  f.innerHTML = isFile
    ? `<video src="${url}" controls autoplay playsinline></video>`
    : `<iframe src="${url}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  vmodal.classList.add('show');
}
function closeVideo(){ vmodal.classList.remove('show'); $('#vmodalFrame').innerHTML=''; }
$('#vmodalClose').onclick = closeVideo;
vmodal.onclick = e=>{ if(e.target===vmodal) closeVideo(); };

/* ===================================================================
   FOTO PROGRES (IndexedDB)
   =================================================================== */
let photos = [];

async function loadPhotos(){
  try { photos = await PhotoDB.all(); } catch(e){ photos = []; }
  renderPhotoGrid();
  renderBeforeAfter();
  renderTimeline();
}

function fileToDataURL(file){
  return new Promise((res, rej)=>{
    const r = new FileReader();
    r.onload = ()=> res(r.result);
    r.onerror = ()=> rej(r.error);
    r.readAsDataURL(file);
  });
}
// kompres agar IndexedDB tidak membengkak
async function compress(dataUrl, max=1200, q=0.82){
  return new Promise((resolve)=>{
    const img = new Image();
    img.onload = ()=>{
      let {width:w, height:h} = img;
      if(w>h && w>max){ h=h*max/w; w=max; }
      else if(h>=w && h>max){ w=w*max/h; h=max; }
      const cv = document.createElement('canvas'); cv.width=w; cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      try { resolve(cv.toDataURL('image/jpeg', q)); }
      catch(e){ resolve(dataUrl); } // format aneh: simpan apa adanya
    };
    img.onerror = ()=> resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function handleFiles(fileList){
  const files = Array.from(fileList||[]);
  for(const file of files){
    if(!file.type.startsWith('image/') && !/\.(heic|heif|tiff?|bmp|webp|gif)$/i.test(file.name)) continue;
    let url;
    try {
      const raw = await fileToDataURL(file);
      url = file.type.startsWith('image/') ? await compress(raw) : raw;
    } catch(e){ continue; }
    const now = new Date();
    await PhotoDB.add({
      id: 'p_' + now.getTime() + '_' + Math.random().toString(36).slice(2,7),
      date: now.toISOString().slice(0,10),
      ts: now.getTime(),
      url, note:''
    });
  }
  closeSheet();
  await loadPhotos();
  // pindah ke tab foto biar langsung kelihatan
  switchTab('photos');
}

function renderPhotoGrid(){
  const grid = $('#photoGrid');
  const empty = $('#photoEmpty');
  grid.innerHTML = '';
  if(photos.length===0){ empty.style.display='block'; return; }
  empty.style.display='none';
  // tampil terbaru dulu
  [...photos].reverse().forEach(p=>{
    const d = new Date(p.ts);
    const card = document.createElement('div');
    card.className = 'photo-card fade-up';
    card.innerHTML = `
      <img src="${p.url}" alt="Foto progres ${p.date}" loading="lazy">
      <div class="meta">
        <p class="mono text-[11px]">${d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}</p>
        ${p.note?`<p class="text-[11px] opacity-80 truncate">${p.note}</p>`:''}
      </div>`;
    card.onclick = ()=> openPhoto(p);
    grid.appendChild(card);
  });
}

/* before / after */
function renderBeforeAfter(){
  const wrap = $('#baWrap');
  if(photos.length<2){
    wrap.innerHTML = `<p class="text-muted text-sm text-center py-8">Tambahkan minimal 2 foto untuk membandingkan sebelum &amp; sesudah.</p>`;
    return;
  }
  const before = photos[0];                 // paling lama
  const after  = photos[photos.length-1];   // paling baru
  const bd = new Date(before.ts).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
  const ad = new Date(after.ts).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
  wrap.innerHTML = `
    <div class="ba" id="baBox" style="--split:50%">
      <img class="before" src="${before.url}" alt="sebelum">
      <img class="after"  src="${after.url}"  alt="sesudah">
      <span class="tag" style="left:10px">SEBELUM · ${bd}</span>
      <span class="tag" style="right:10px">SESUDAH · ${ad}</span>
      <div class="handle"></div>
    </div>`;
  setupBA();
}
function setupBA(){
  const box = $('#baBox'); if(!box) return;
  const set = (clientX)=>{
    const r = box.getBoundingClientRect();
    let p = (clientX - r.left) / r.width * 100;
    p = Math.max(2, Math.min(98, p));
    box.style.setProperty('--split', p+'%');
  };
  let drag=false;
  const down=(x)=>{ drag=true; set(x); };
  box.addEventListener('mousedown', e=> down(e.clientX));
  box.addEventListener('touchstart', e=> down(e.touches[0].clientX), {passive:true});
  window.addEventListener('mousemove', e=>{ if(drag) set(e.clientX); });
  window.addEventListener('touchmove', e=>{ if(drag) set(e.touches[0].clientX); }, {passive:true});
  window.addEventListener('mouseup', ()=> drag=false);
  window.addEventListener('touchend', ()=> drag=false);
}

/* timeline slider */
function renderTimeline(){
  const card = $('#timelineCard');
  if(photos.length<2){ card.style.display='none'; return; }
  card.style.display='block';
  const slider = $('#timelineSlider');
  slider.max = photos.length-1;
  slider.value = photos.length-1;
  const show = (idx)=>{
    const p = photos[idx];
    $('#timelineImg').src = p.url;
    $('#timelineDate').textContent = new Date(p.ts).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
  };
  slider.oninput = ()=> show(+slider.value);
  show(photos.length-1);
}

/* photo modal */
let activePhoto = null;
function openPhoto(p){
  activePhoto = p;
  $('#pmodalImg').src = p.url;
  $('#pmodalDate').textContent = new Date(p.ts).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('#pmodalNote').value = p.note || '';
  $('#pmodal').classList.add('show');
}
$('#pmodalClose').onclick = ()=> $('#pmodal').classList.remove('show');
$('#pmodal').onclick = e=>{ if(e.target===$('#pmodal')) $('#pmodal').classList.remove('show'); };
$('#pmodalSaveNote').onclick = async ()=>{
  if(!activePhoto) return;
  await PhotoDB.update(activePhoto.id, { note: $('#pmodalNote').value });
  await loadPhotos();
  $('#pmodal').classList.remove('show');
};
$('#pmodalDelete').onclick = async ()=>{
  if(!activePhoto) return;
  if(confirm('Hapus foto ini?')){
    await PhotoDB.remove(activePhoto.id);
    await loadPhotos();
    $('#pmodal').classList.remove('show');
  }
};

/* add-photo sheet + sumber */
const sheet = $('#addsheet');
$('#addPhotoBtn').onclick = ()=> sheet.classList.add('show');
$('#addClose').onclick    = ()=> sheet.classList.remove('show');
sheet.onclick = e=>{ if(e.target===sheet) sheet.classList.remove('show'); };
function closeSheet(){ sheet.classList.remove('show'); }
$('#srcCamera').onclick  = ()=> $('#inpCamera').click();
$('#srcGallery').onclick = ()=> $('#inpGallery').click();
$('#srcFile').onclick    = ()=> $('#inpFile').click();
$('#inpCamera').onchange  = e=> handleFiles(e.target.files);
$('#inpGallery').onchange = e=> handleFiles(e.target.files);
$('#inpFile').onchange    = e=> handleFiles(e.target.files);

/* ===================================================================
   RENDER — TAB RIWAYAT
   =================================================================== */
function renderHistory(){
  const hist   = JSON.parse(localStorage.getItem(HIST) || '{}');
  const streak = JSON.parse(localStorage.getItem(STREAK) || '{"count":0}').count;
  const cells = [];
  for(let i=29;i>=0;i--){
    const d = new Date(today); d.setDate(d.getDate()-i);
    const k = d.toISOString().slice(0,10);
    cells.push({ k, d, pct: hist[k]?hist[k].pct:null });
  }
  const rec = cells.filter(c=>c.pct!==null);
  const perfect = rec.filter(c=>c.pct===100).length;
  const avg = rec.length ? Math.round(rec.reduce((a,c)=>a+c.pct,0)/rec.length) : 0;
  $('#statStreak').textContent  = streak;
  $('#statPerfect').textContent = perfect;
  $('#statAvg').textContent     = avg+'%';

  const hm = $('#heatmap'); hm.innerHTML='';
  cells.forEach(c=>{
    let bg='var(--line)';
    if(c.pct!==null){
      if(c.pct>=100) bg='var(--gold)';
      else if(c.pct>=66) bg='rgba(224,165,38,.7)';
      else if(c.pct>=33) bg='rgba(224,165,38,.4)';
      else if(c.pct>0)   bg='rgba(224,165,38,.2)';
    }
    const cell = document.createElement('div');
    cell.className='hcell';
    cell.style.background = bg;
    cell.title = `${c.d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})} — ${c.pct===null?'belum ada':c.pct+'%'}`;
    if(c.k===dayKey) cell.style.outline='2px solid var(--sky)';
    hm.appendChild(cell);
  });

  const log = $('#logList'); log.innerHTML='';
  const keys = Object.keys(hist).sort().reverse().slice(0,14);
  if(keys.length===0){
    log.innerHTML = '<p class="text-muted text-sm py-2">Belum ada catatan. Mulai centang kegiatan hari ini.</p>';
  }
  keys.forEach(k=>{
    const h = hist[k];
    const d = new Date(k+'T00:00:00');
    const col = h.pct>=100 ? 'var(--gold)' : h.pct>=50 ? 'var(--sky)' : 'var(--muted)';
    const row = document.createElement('div');
    row.className='flex items-center gap-3 py-1.5';
    row.innerHTML = `
      <span class="mono text-[12px] text-muted w-24 flex-none">${d.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'})}</span>
      <div class="seg flex-1"><span style="width:${h.pct}%;background:${col}"></span></div>
      <span class="mono text-[12px] w-10 text-right" style="color:${col}">${h.pct}%</span>`;
    log.appendChild(row);
  });
}

/* ===================================================================
   NAV TABS
   =================================================================== */
function switchTab(tab){
  $$('.navbtn').forEach(b=> b.classList.toggle('active', b.dataset.tab===tab));
  $('#tab-today').classList.toggle('hidden', tab!=='today');
  $('#tab-photos').classList.toggle('hidden', tab!=='photos');
  $('#tab-history').classList.toggle('hidden', tab!=='history');
  $('#tab-weight').classList.toggle('hidden', tab!=='weight');
  if(tab==='history'){ renderHistory(); renderTrend(); }
  if(tab==='photos')  loadPhotos();
  if(tab==='weight')  renderWeight();
  window.scrollTo({top:0, behavior:'smooth'});
}
$$('.navbtn').forEach(b=> b.onclick = ()=> switchTab(b.dataset.tab));

/* ===================================================================
   META + GLOBAL
   =================================================================== */
$('#dayName').textContent  = DAYS[today.getDay()];
$('#dateStr').textContent  = today.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
$('#focusTitle').textContent = isWorkoutDay ? DATA.workouts[today.getDay()].name : 'Istirahat & Pemulihan';

$('#resetBtn').onclick = ()=>{ if(confirm('Reset semua centang hari ini?')){ state={}; lastPct=0; save(); render(); } };
$('#clearAllBtn').onclick = async ()=>{
  if(confirm('Hapus SEMUA data (centang, riwayat, streak, berat, dan FOTO)? Tidak bisa dibatalkan.')){
    Object.keys(localStorage).filter(k=>k.startsWith('forge-')).forEach(k=>localStorage.removeItem(k));
    try { await PhotoDB.clearAll(); } catch(e){}
    location.reload();
  }
};

document.addEventListener('keydown', e=>{
  if(e.key==='Escape'){
    closeVideo();
    $('#pmodal').classList.remove('show');
    sheet.classList.remove('show');
  }
});

/* ===================================================================
   GRAFIK SVG (tanpa library) — dipakai tren konsistensi & berat
   =================================================================== */
function lineChartSVG(points, opts={}){
  // points: [{x:label, y:number}]
  const W = 600, H = 220, padL = 38, padR = 14, padT = 14, padB = 28;
  const color = opts.color || 'var(--gold)';
  const fill  = opts.fill  || 'rgba(224,165,38,.14)';
  const yMin = opts.yMin !== undefined ? opts.yMin : Math.min(...points.map(p=>p.y));
  const yMax = opts.yMax !== undefined ? opts.yMax : Math.max(...points.map(p=>p.y));
  const span = (yMax - yMin) || 1;
  const n = points.length;
  const px = (i)=> padL + (n<=1 ? 0 : i*(W-padL-padR)/(n-1));
  const py = (v)=> padT + (1-(v-yMin)/span)*(H-padT-padB);

  let path='', area='';
  points.forEach((p,i)=>{
    const X=px(i), Y=py(p.y);
    path += (i===0?`M${X},${Y}`:` L${X},${Y}`);
  });
  if(n>0) area = `M${px(0)},${py(points[0].y)}` + points.map((p,i)=>` L${px(i)},${py(p.y)}`).join('') + ` L${px(n-1)},${H-padB} L${px(0)},${H-padB} Z`;

  // gridlines + y labels (3)
  let grid='';
  for(let g=0; g<=2; g++){
    const val = yMin + span*g/2;
    const Y = py(val);
    grid += `<line x1="${padL}" y1="${Y}" x2="${W-padR}" y2="${Y}" stroke="var(--line)" stroke-width="1"/>`;
    grid += `<text x="4" y="${Y+4}" fill="var(--faint)" font-size="11" font-family="JetBrains Mono,monospace">${Math.round(val)}${opts.unit||''}</text>`;
  }
  // x labels (first, mid, last)
  let xlab='';
  const idxs = n>1 ? [0, Math.floor((n-1)/2), n-1] : [0];
  idxs.forEach(i=>{
    if(points[i]) xlab += `<text x="${px(i)}" y="${H-8}" fill="var(--faint)" font-size="10" font-family="JetBrains Mono,monospace" text-anchor="middle">${points[i].x}</text>`;
  });
  // dots
  let dots='';
  points.forEach((p,i)=>{ dots += `<circle cx="${px(i)}" cy="${py(p.y)}" r="3" fill="${color}"/>`; });

  return `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" role="img">
    ${grid}
    ${area?`<path d="${area}" fill="${fill}"/>`:''}
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${xlab}
  </svg>`;
}

/* ---- Tren konsistensi (dari history %) ---- */
function renderTrend(){
  const hist = JSON.parse(localStorage.getItem(HIST) || '{}');
  const pts = [];
  for(let i=29;i>=0;i--){
    const d = new Date(today); d.setDate(d.getDate()-i);
    const k = d.toISOString().slice(0,10);
    if(hist[k]) pts.push({ x:d.toLocaleDateString('id-ID',{day:'numeric',month:'short'}), y:hist[k].pct });
  }
  const el = $('#trendChart');
  if(pts.length<2){ el.innerHTML = '<p class="text-muted text-sm text-center py-6">Belum cukup data. Centang kegiatan beberapa hari untuk melihat tren.</p>'; return; }
  el.innerHTML = lineChartSVG(pts, { color:'var(--gold)', fill:'rgba(224,165,38,.14)', yMin:0, yMax:100, unit:'%' });
}

/* ===================================================================
   BERAT BADAN
   =================================================================== */
const WKEY = 'forge-weight'; // [{date, ts, kg, cm}]
function getWeights(){ return JSON.parse(localStorage.getItem(WKEY) || '[]'); }
function setWeights(arr){ localStorage.setItem(WKEY, JSON.stringify(arr)); }

$('#wSave').onclick = ()=>{
  const kg = parseFloat($('#wInput').value);
  const cm = parseFloat($('#hInput').value);
  if(!kg || kg<=0){ flashBMI('Masukkan berat yang valid.', true); return; }
  const arr = getWeights();
  const now = new Date();
  const dkey = now.toISOString().slice(0,10);
  // satu entri per hari (timpa kalau sudah ada)
  const existing = arr.find(w=>w.date===dkey);
  if(existing){ existing.kg=kg; if(cm) existing.cm=cm; existing.ts=now.getTime(); }
  else arr.push({ date:dkey, ts:now.getTime(), kg, cm: cm||null });
  arr.sort((a,b)=>a.ts-b.ts);
  setWeights(arr);
  $('#wInput').value=''; 
  renderWeight();
};
function flashBMI(msg, warn){
  const el = $('#bmiOut');
  el.textContent = msg;
  el.style.color = warn ? '#f87171' : 'var(--muted)';
}
function renderWeight(){
  const arr = getWeights();
  // prefill tinggi terakhir
  const lastCm = [...arr].reverse().find(w=>w.cm);
  if(lastCm && !$('#hInput').value) $('#hInput').value = lastCm.cm;

  $('#wCount').textContent = arr.length;
  if(arr.length===0){
    $('#wLatest').textContent='—'; $('#wChange').textContent='—';
    $('#weightChart').innerHTML = '<p class="text-muted text-sm text-center py-6">Belum ada catatan berat. Isi di atas untuk mulai.</p>';
    $('#wLog').innerHTML=''; flashBMI('');
    return;
  }
  const latest = arr[arr.length-1];
  const first  = arr[0];
  $('#wLatest').textContent = latest.kg.toFixed(1);
  const diff = latest.kg - first.kg;
  const sign = diff>0?'+':'';
  $('#wChange').textContent = (arr.length>1) ? `${sign}${diff.toFixed(1)}` : '—';
  $('#wChange').style.color = diff>0 ? 'var(--sky)' : diff<0 ? 'var(--sage)' : 'var(--muted)';

  // BMI
  const cm = latest.cm || (lastCm && lastCm.cm);
  if(cm){
    const m = cm/100;
    const bmi = latest.kg/(m*m);
    let cat = bmi<18.5?'kurang':bmi<25?'ideal':bmi<30?'lebih':'obesitas';
    flashBMI(`BMI: ${bmi.toFixed(1)} (${cat}) · tinggi ${cm} cm`);
  } else flashBMI('Isi tinggi (sekali saja) untuk menghitung BMI otomatis.');

  // chart
  const pts = arr.map(w=>({ x:new Date(w.ts).toLocaleDateString('id-ID',{day:'numeric',month:'short'}), y:w.kg }));
  if(pts.length<2){
    $('#weightChart').innerHTML = '<p class="text-muted text-sm text-center py-6">Tambah minimal 2 catatan untuk melihat grafik.</p>';
  } else {
    const ys = pts.map(p=>p.y);
    const pad = Math.max(1,(Math.max(...ys)-Math.min(...ys))*0.15);
    $('#weightChart').innerHTML = lineChartSVG(pts, { color:'var(--gold)', fill:'rgba(224,165,38,.14)', yMin:Math.min(...ys)-pad, yMax:Math.max(...ys)+pad, unit:'' });
  }

  // log
  const log = $('#wLog'); log.innerHTML='';
  [...arr].reverse().slice(0,20).forEach(w=>{
    const d = new Date(w.ts);
    const row = document.createElement('div');
    row.className='flex items-center justify-between py-1.5 border-b hairline';
    row.innerHTML = `
      <span class="mono text-[12px] text-muted">${d.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span>
      <span class="mono text-[13px] accent-gold">${w.kg.toFixed(1)} kg</span>`;
    log.appendChild(row);
  });
}

/* ===================================================================
   BACKUP / RESTORE
   =================================================================== */
$('#exportBtn').onclick = async ()=>{
  const status = $('#ioStatus');
  status.style.color='var(--muted)'; status.textContent='Menyiapkan cadangan…';
  try {
    const ls = {};
    Object.keys(localStorage).filter(k=>k.startsWith('forge-')).forEach(k=> ls[k]=localStorage.getItem(k));
    let pics = [];
    try { pics = await PhotoDB.all(); } catch(e){}
    const backup = { app:'forge', version:1, exportedAt:new Date().toISOString(), localStorage:ls, photos:pics };
    const blob = new Blob([JSON.stringify(backup)], { type:'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forge-backup-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    status.style.color='var(--sage)';
    status.textContent = `Berhasil diekspor · ${pics.length} foto, ${Object.keys(ls).length} data.`;
  } catch(e){
    status.style.color='#f87171'; status.textContent='Gagal mengekspor: '+e.message;
  }
};
$('#importBtn').onclick = ()=> $('#inpImport').click();
$('#inpImport').onchange = async (e)=>{
  const file = e.target.files[0]; if(!file) return;
  const status = $('#ioStatus');
  if(!confirm('Memulihkan akan MENIMPA data saat ini dengan isi file cadangan. Lanjutkan?')) { e.target.value=''; return; }
  status.style.color='var(--muted)'; status.textContent='Memulihkan…';
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if(data.app!=='forge') throw new Error('File bukan cadangan FORGE.');
    // restore localStorage
    Object.keys(localStorage).filter(k=>k.startsWith('forge-')).forEach(k=>localStorage.removeItem(k));
    Object.entries(data.localStorage||{}).forEach(([k,v])=> localStorage.setItem(k,v));
    // restore photos
    try {
      await PhotoDB.clearAll();
      for(const p of (data.photos||[])) await PhotoDB.add(p);
    } catch(err){}
    status.style.color='var(--sage)'; status.textContent='Berhasil dipulihkan. Memuat ulang…';
    setTimeout(()=> location.reload(), 800);
  } catch(err){
    status.style.color='#f87171'; status.textContent='Gagal memulihkan: '+err.message;
  }
  e.target.value='';
};

render();
loadPhotos();
