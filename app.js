/* 5th Dimension: an unofficial fan guide to the original 1959-64 series. */
(function(){
'use strict';
var EPS = window.EPS || [];
var BY = {}; EPS.forEach(function(e){ BY[e.id] = e; });
var KEY = 'fifthdim.v1';
var THEMES = {
  time:'Time travel', space:'Space', aliens:'Aliens', death:'Death calls', devil:'Deals with the devil',
  wishes:'Wishes & bargains', war:'War', machines:'Machines & robots', past:'The past', identity:'Who am I?',
  paranoia:'Fear & mobs', west:'Old West', afterlife:'Afterlife', fame:'Show business', greed:'Greed',
  kids:'Children', dreams:'Dreams & madness', magic:'Magic & curses', doom:'End of the world',
  small:'Giants & tiny people', heart:'Heartwarmers'
};
var WRITER_FILTERS = [
  ['any','Any writer'], ['Rod Serling','Serling'], ['Richard Matheson','Matheson'],
  ['Charles Beaumont','Beaumont'], ['George Clayton Johnson','G. C. Johnson'], ['Earl Hamner Jr.','Hamner']
];
var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

/* ---------- storage ---------- */
function blank(){ return {w:{}, r:{}, n:{}, top:[], best:{}, plays:{}, f:{s:[], wr:'any', th:[], un:false}, last:null}; }
var S = load();
function load(){
  var s = blank();
  try{
    var raw = localStorage.getItem(KEY);
    if(raw){ var o = JSON.parse(raw); for(var k in s){ if(o[k] !== undefined) s[k] = o[k]; } }
  }catch(e){}
  if(!s.f || typeof s.f !== 'object') s.f = blank().f;
  return s;
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){ toast('Could not save on this device'); } }

/* ---------- helpers ---------- */
function $(sel, root){ return (root||document).querySelector(sel); }
function $$(sel, root){ return Array.prototype.slice.call((root||document).querySelectorAll(sel)); }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function enc(s){ return encodeURIComponent(s); }
function fmtDate(d){ var p = d.split('-'); return MONTHS[+p[1]-1] + ' ' + (+p[2]) + ', ' + p[0]; }
function year(e){ return +e.d.slice(0,4); }
function se(e){ return 'S' + e.s + ' · E' + e.e; }
function shuffle(a){ a = a.slice(); for(var i=a.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function starStr(n){ var s=''; for(var i=0;i<5;i++) s += i<n ? '★' : '☆'; return s; }
function writerLine(e){ return e.w.join(' & '); }
function personLink(n){ return '<a href="#/person/' + enc(n) + '">' + esc(n) + '</a>'; }
function watchedCount(list){ var c=0; (list||EPS).forEach(function(e){ if(S.w[e.id]) c++; }); return c; }
var toastT;
function toast(msg){ var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove('on'); }, 1800); }
function spiralD(turns, r){
  var d = '', n = turns*60, i;
  for(i=0;i<=n;i++){ var a = i/60*2*Math.PI, rr = r*i/n; d += (i?'L':'M') + (rr*Math.cos(a)).toFixed(2) + ' ' + (rr*Math.sin(a)).toFixed(2); }
  return d;
}
function spiralSVG(cls){ return '<svg class="'+cls+'" viewBox="-50 -50 100 100" aria-hidden="true"><path class="spiral-path" d="'+spiralD(6,46)+'"/></svg>'; }

/* ---------- people index ---------- */
var PEOPLE = {};
function addP(name, role, e){
  if(!PEOPLE[name]) PEOPLE[name] = {name:name, roles:{}, eps:{}};
  var p = PEOPLE[name]; p.roles[role] = (p.roles[role]||0) + 1; p.eps[e.id] = true;
  if(!p[role]) p[role] = []; p[role].push(e.id);
}
EPS.forEach(function(e){
  e.w.forEach(function(n){ addP(n,'Writer',e); });
  (e.sp||[]).forEach(function(n){ addP(n,'Source story',e); });
  e.dir.forEach(function(n){ addP(n,'Director',e); });
  e.cast.forEach(function(n){ addP(n,'Cast',e); });
});
function pcount(p){ return Object.keys(p.eps).length; }

/* ---------- static noise ---------- */
var noiseCv = $('#static'), noiseCx = noiseCv.getContext('2d'), noiseImgs = [], noiseI = 0;
function makeNoise(w,h){
  var out = [];
  for(var k=0;k<4;k++){
    var img = noiseCx.createImageData(w,h), d = img.data;
    for(var i=0;i<d.length;i+=4){ var v = Math.random()*255|0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; }
    out.push(img);
  }
  return out;
}
function sizeNoise(){ noiseCv.width = 160; noiseCv.height = 300; noiseImgs = makeNoise(160,300); }
sizeNoise();
noiseCv.style.imageRendering = 'pixelated';
var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var lastN = 0;
function noiseTick(t){
  if(!document.hidden && t - lastN > 90){ noiseCx.putImageData(noiseImgs[noiseI++ % noiseImgs.length],0,0); lastN = t; }
  if(!reduce) requestAnimationFrame(noiseTick);
}
noiseCx.putImageData(noiseImgs[0],0,0);
if(!reduce) requestAnimationFrame(noiseTick);
function staticInto(canvas){
  canvas.width = 120; canvas.height = 60; var cx = canvas.getContext('2d'), img = cx.createImageData(120,60), d = img.data;
  for(var i=0;i<d.length;i+=4){ var v = Math.random()*255|0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; }
  cx.putImageData(img,0,0);
}

/* ---------- router ---------- */
var view = $('#view');
function route(){
  var h = location.hash.replace(/^#\/?/, ''), parts = h.split('/'), q = {};
  var qi = parts[parts.length-1].indexOf('?');
  if(qi >= 0){
    parts[parts.length-1].slice(qi+1).split('&').forEach(function(kv){ var a = kv.split('='); q[a[0]] = decodeURIComponent(a[1]||''); });
    parts[parts.length-1] = parts[parts.length-1].slice(0,qi);
  }
  var r = parts[0] || '', tab = 'home';
  if(r === 'eps' || r === 'ep') tab = 'eps';
  else if(r === 'play' || r === 'quiz' || r === 'trivia') tab = 'play';
  else if(r === 'people' || r === 'person') tab = 'people';
  else if(r === 'log') tab = 'log';
  $$('.tabs a').forEach(function(a){ a.classList.toggle('on', a.getAttribute('data-tab') === tab); });
  if(r !== 'quiz') QZ = null;
  if(r === 'eps') vEpisodes(q);
  else if(r === 'ep') vEpisode(decodeURIComponent(parts[1]||''));
  else if(r === 'play') vPlay();
  else if(r === 'quiz') vQuiz(parts[1]);
  else if(r === 'trivia') vTrivia();
  else if(r === 'people') vPeople(q);
  else if(r === 'person') vPerson(decodeURIComponent(parts[1]||''));
  else if(r === 'log') vLog();
  else vHome();
  $('#tagline').textContent = watchedCount() + ' / 156 seen';
  if(!keepScroll) window.scrollTo(0,0);
  keepScroll = false;
}
var keepScroll = false;
function rerender(){ keepScroll = true; var y = window.pageYOffset; route(); window.scrollTo(0,y); }
window.addEventListener('hashchange', route);

/* ---------- TONIGHT ---------- */
function matches(){
  var f = S.f;
  return EPS.filter(function(e){
    if(f.s.length && f.s.indexOf(e.s) < 0) return false;
    if(f.wr !== 'any' && e.w.indexOf(f.wr) < 0) return false;
    if(f.th.length){ var ok = false; f.th.forEach(function(t){ if(e.th.indexOf(t) >= 0) ok = true; }); if(!ok) return false; }
    if(f.un && S.w[e.id]) return false;
    return true;
  });
}
function vHome(){
  var m = matches(), last = S.last && BY[S.last], wc = watchedCount();
  var h = '<div class="hero">' + spiralSVG('big-spiral') +
    '<button class="btn solid door" id="spin">Tonight\'s episode</button>' +
    '<div class="count-line">' + m.length + ' episode' + (m.length===1?'':'s') + ' match your filters</div></div>';
  if(last){
    h += '<div class="card pick" id="pickcard"><div class="kicker">' + se(last) + ' · ' + fmtDate(last.d) + '</div>' +
      '<h1>' + esc(last.t) + '</h1><p class="muted small">Written by ' + esc(writerLine(last)) + (S.w[last.id] ? ' · Seen' : '') + '</p>' +
      '<p class="serif">' + esc(last.sum) + '</p><div class="row2"><a class="btn" href="#/ep/' + last.id + '">Open</a><button class="btn ghost" id="again">Another</button></div></div>';
  }
  h += '<div class="lbl">Season</div><div class="chips">' +
    '<button class="chip' + (S.f.s.length?'':' on') + '" data-s="0">All</button>' +
    [1,2,3,4,5].map(function(s){ return '<button class="chip' + (S.f.s.indexOf(s)>=0?' on':'') + '" data-s="'+s+'">' + s + '</button>'; }).join('') + '</div>';
  h += '<div class="lbl">Written by</div><div class="chips">' + WRITER_FILTERS.map(function(w){
    return '<button class="chip' + (S.f.wr===w[0]?' on':'') + '" data-wr="' + esc(w[0]) + '">' + esc(w[1]) + '</button>'; }).join('') + '</div>';
  h += '<div class="lbl">Theme</div><div class="chips">' + Object.keys(THEMES).map(function(k){
    return '<button class="chip' + (S.f.th.indexOf(k)>=0?' on':'') + '" data-th="' + k + '">' + THEMES[k] + '</button>'; }).join('') + '</div>';
  h += '<div class="toggle" style="margin-top:16px"><span class="small">Only episodes I haven\'t seen</span><button class="switch' + (S.f.un?' on':'') + '" id="un" aria-label="Only unseen"></button></div>';
  h += '<div class="card"><div class="kicker">Your progress</div><div class="bar"><i style="width:' + (wc/156*100).toFixed(1) + '%"></i></div>' +
    '<div class="count-line">' + wc + ' of 156 episodes seen' + (S.f.s.length||S.f.th.length||S.f.wr!=='any' ? '' : '') + '</div>' +
    '<div class="row2" style="margin-top:12px"><a class="btn ghost" href="#/eps">Episode list</a><a class="btn ghost" href="#/play">Quizzes</a></div></div>';
  view.innerHTML = h;
  function spin(){
    var list = matches();
    if(!list.length){ toast('Nothing matches. Loosen a filter.'); return; }
    var cands = list.length > 1 && S.last ? list.filter(function(e){ return e.id !== S.last; }) : list;
    S.last = pick(cands).id; save(); rerender();
    var c = $('#pickcard'); if(c) c.scrollIntoView({behavior:'smooth', block:'center'});
  }
  $('#spin').onclick = spin;
  if($('#again')) $('#again').onclick = spin;
  $$('[data-s]').forEach(function(b){ b.onclick = function(){
    var s = +b.getAttribute('data-s');
    if(!s) S.f.s = []; else { var i = S.f.s.indexOf(s); if(i>=0) S.f.s.splice(i,1); else S.f.s.push(s); }
    save(); rerender(); }; });
  $$('[data-wr]').forEach(function(b){ b.onclick = function(){ S.f.wr = b.getAttribute('data-wr'); save(); rerender(); }; });
  $$('[data-th]').forEach(function(b){ b.onclick = function(){
    var t = b.getAttribute('data-th'), i = S.f.th.indexOf(t); if(i>=0) S.f.th.splice(i,1); else S.f.th.push(t); save(); rerender(); }; });
  $('#un').onclick = function(){ S.f.un = !S.f.un; save(); rerender(); };
}

/* ---------- EPISODES ---------- */
var EL = {q:'', s:0, th:'', w:'all'};
function vEpisodes(q){
  if(q && q.th){ EL.th = q.th; EL.s = 0; EL.q = ''; }
  var h = '<input class="search" id="q" type="search" placeholder="Search titles, stars, plots" value="' + esc(EL.q) + '" autocomplete="off">';
  h += '<div class="seg" id="segS"><button data-v="0" class="' + (EL.s===0?'on':'') + '">All</button>' +
    [1,2,3,4,5].map(function(s){ return '<button data-v="'+s+'" class="' + (EL.s===s?'on':'') + '">S'+s+'</button>'; }).join('') + '</div>';
  h += '<div class="row2"><select class="search" id="th"><option value="">Any theme</option>' + Object.keys(THEMES).map(function(k){
      return '<option value="'+k+'"' + (EL.th===k?' selected':'') + '>' + THEMES[k] + '</option>'; }).join('') + '</select>' +
    '<select class="search" id="wf"><option value="all"' + (EL.w==='all'?' selected':'') + '>All episodes</option><option value="un"' + (EL.w==='un'?' selected':'') + '>Not seen</option><option value="seen"' + (EL.w==='seen'?' selected':'') + '>Seen</option></select></div>';
  h += '<div id="list"></div>';
  view.innerHTML = h;
  var qi = $('#q');
  qi.oninput = function(){ EL.q = qi.value; drawList(); };
  $$('#segS button').forEach(function(b){ b.onclick = function(){ EL.s = +b.getAttribute('data-v'); $$('#segS button').forEach(function(x){ x.classList.toggle('on', x===b); }); drawList(); }; });
  $('#th').onchange = function(){ EL.th = this.value; drawList(); };
  $('#wf').onchange = function(){ EL.w = this.value; drawList(); };
  drawList();
}
function epRow(e, extra){
  return '<div class="ep" data-id="' + e.id + '">' +
    '<button class="tick' + (S.w[e.id]?' on':'') + '" data-tick="' + e.id + '" aria-label="Seen"></button>' +
    '<a class="body" href="#/ep/' + e.id + '"><div class="t">' + esc(e.t) + '</div><div class="m">' + se(e) + ' · ' + year(e) + ' · ' + esc(e.w[0]) + (e.w.length>1?' +':'') + '</div></a>' +
    (S.r[e.id] ? '<span class="stars">' + starStr(S.r[e.id]) + '</span>' : '') + (extra||'') + '</div>';
}
function bindTicks(root, after){
  $$('[data-tick]', root).forEach(function(b){ b.onclick = function(ev){
    ev.preventDefault(); var id = b.getAttribute('data-tick');
    if(S.w[id]) delete S.w[id]; else S.w[id] = new Date().toISOString().slice(0,10);
    save(); b.classList.toggle('on', !!S.w[id]); $('#tagline').textContent = watchedCount() + ' / 156 seen';
    if(after) after();
  }; });
}
function drawList(){
  var term = EL.q.trim().toLowerCase();
  var list = EPS.filter(function(e){
    if(EL.s && e.s !== EL.s) return false;
    if(EL.th && e.th.indexOf(EL.th) < 0) return false;
    if(EL.w === 'un' && S.w[e.id]) return false;
    if(EL.w === 'seen' && !S.w[e.id]) return false;
    if(term){ var hay = (e.t + ' ' + e.cast.join(' ') + ' ' + e.w.join(' ') + ' ' + e.dir.join(' ') + ' ' + e.sum).toLowerCase(); if(hay.indexOf(term) < 0) return false; }
    return true;
  });
  var h = '';
  if(!list.length) h = '<div class="empty">Nothing here. Not even a shadow.</div>';
  [1,2,3,4,5].forEach(function(s){
    var inS = list.filter(function(e){ return e.s === s; });
    if(!inS.length) return;
    var all = EPS.filter(function(e){ return e.s === s; }), w = watchedCount(all);
    h += '<div class="season-head"><h2>Season ' + s + '</h2><div class="bar"><i style="width:' + (w/all.length*100).toFixed(1) + '%"></i></div><span class="m muted small" style="font-family:var(--mono)" data-sc="'+s+'">' + w + '/' + all.length + '</span></div>';
    h += inS.map(function(e){ return epRow(e); }).join('');
  });
  var L = $('#list'); L.innerHTML = h;
  bindTicks(L, function(){ var y = window.pageYOffset; drawList(); window.scrollTo(0,y); });
}

/* ---------- EPISODE ---------- */
function vEpisode(id){
  var e = BY[id];
  if(!e){ view.innerHTML = '<div class="empty">That door doesn\'t open.</div>'; return; }
  var i = EPS.indexOf(e), prev = EPS[i-1], next = EPS[i+1], inTop = S.top.indexOf(e.id);
  var h = '<a class="back" href="#/eps">‹ Episodes</a>';
  h += '<div class="kicker">' + se(e) + ' · No. ' + e.no + ' of 156</div><h1>' + esc(e.t) + '</h1>';
  h += '<div class="facts">' +
    '<div class="fact"><div class="k">Aired</div><div class="v">' + fmtDate(e.d) + '</div></div>' +
    '<div class="fact"><div class="k">Written</div><div class="v">' + e.w.map(personLink).join(' & ') + '</div></div>' +
    (e.src ? '<div class="fact"><div class="k">Source</div><div class="v">' + (e.sp && e.sp.length ? esc(e.src.replace(e.sp[0],'')) + personLink(e.sp[0]) : esc(e.src)) + '</div></div>' : '') +
    '<div class="fact"><div class="k">Directed</div><div class="v">' + e.dir.map(personLink).join(' & ') + '</div></div>' +
    '<div class="fact"><div class="k">Starring</div><div class="v">' + e.cast.map(personLink).join(', ') + '</div></div></div>';
  h += '<p class="serif">' + esc(e.sum) + '</p>';
  h += '<div class="card twist" id="twist"><div class="cover" id="cover"><canvas></canvas><span>Tap to reveal the twist</span><small>Spoiler ahead</small></div>' +
    '<div class="kicker">The twist</div><p class="serif" style="margin:0">' + esc(e.tw) + '</p></div>';
  h += '<div>' + e.th.map(function(t){ return '<a class="theme-chip" href="#/eps?th=' + t + '">' + THEMES[t] + '</a>'; }).join('') + '</div>';
  if(e.tr) h += '<div class="card"><div class="kicker">Did you know</div><p class="serif" style="margin:0">' + esc(e.tr) + '</p></div>';
  h += '<h2>Your log</h2><div class="card">' +
    '<div class="toggle"><span>' + (S.w[e.id] ? 'Seen on ' + fmtDate(S.w[e.id]) : 'Not seen yet') + '</span><button class="switch' + (S.w[e.id]?' on':'') + '" id="seen" aria-label="Seen"></button></div>' +
    '<div class="rule"></div><div class="lbl" style="margin-top:0">Your rating</div><div class="stars-in" id="stars">' +
      [1,2,3,4,5].map(function(n){ return '<button data-n="'+n+'" class="' + ((S.r[e.id]||0)>=n?'on':'') + '" aria-label="'+n+' stars">★</button>'; }).join('') + '</div>' +
    '<div class="lbl">Notes</div><textarea class="notes" id="notes" placeholder="A line or two for yourself">' + esc(S.n[e.id]||'') + '</textarea>' +
    '<div class="rule"></div><button class="btn block ' + (inTop>=0?'ghost':'') + '" id="topbtn">' + (inTop>=0 ? 'On your Top 10 at No. ' + (inTop+1) + ' · Remove' : 'Add to my Top 10') + '</button></div>';
  h += '<div class="pn">' + (prev ? '<a href="#/ep/' + prev.id + '">‹ ' + esc(prev.t) + '</a>' : '<span></span>') + (next ? '<a href="#/ep/' + next.id + '" style="text-align:right">' + esc(next.t) + ' ›</a>' : '<span></span>') + '</div>';
  view.innerHTML = h;
  staticInto($('#cover canvas'));
  $('#cover').onclick = function(){ $('#twist').classList.add('open'); };
  $('#seen').onclick = function(){ if(S.w[e.id]) delete S.w[e.id]; else S.w[e.id] = new Date().toISOString().slice(0,10); save(); rerender(); toast(S.w[e.id] ? 'Marked seen' : 'Marked not seen'); };
  $$('#stars button').forEach(function(b){ b.onclick = function(){
    var n = +b.getAttribute('data-n'); if(S.r[e.id] === n) delete S.r[e.id]; else S.r[e.id] = n; save();
    $$('#stars button').forEach(function(x){ x.classList.toggle('on', (S.r[e.id]||0) >= +x.getAttribute('data-n')); });
  }; });
  var nt = $('#notes'), nT;
  nt.oninput = function(){ clearTimeout(nT); nT = setTimeout(function(){ var v = nt.value.trim(); if(v) S.n[e.id] = nt.value; else delete S.n[e.id]; save(); }, 300); };
  nt.onblur = function(){ var v = nt.value.trim(); if(v) S.n[e.id] = nt.value; else delete S.n[e.id]; save(); };
  $('#topbtn').onclick = function(){
    var k = S.top.indexOf(e.id);
    if(k >= 0){ S.top.splice(k,1); toast('Removed from Top 10'); }
    else if(S.top.length >= 10){ toast('Your Top 10 is full. Remove one in Log.'); return; }
    else { S.top.push(e.id); toast('Added at No. ' + S.top.length); }
    save(); rerender();
  };
}

/* ---------- PLAY ---------- */
var MODES = [
  {k:'mix', n:'Mixed bag', d:'A little of everything', ic:'?'},
  {k:'name', n:'Name that episode', d:'From the setup, pick the title', ic:'T'},
  {k:'twist', n:'The twist', d:'From the ending, pick the episode', ic:'!'},
  {k:'cast', n:'Who\'s in it?', d:'Guest stars and their episodes', ic:'★'},
  {k:'crew', n:'Writers & directors', d:'Who wrote it, who shot it', ic:'✎'},
  {k:'when', n:'On the air', d:'Seasons and air years', ic:'59'},
  {k:'dyk', n:'Did you know', d:'Behind-the-scenes trivia', ic:'i'}
];
function vPlay(){
  var h = '<div class="hero" style="padding-bottom:0">' + spiralSVG('big-spiral') + '</div>';
  h += '<h2>Quizzes</h2><p class="muted small" style="margin-top:-4px">Ten questions each. New questions every time.</p><div class="modes">' + MODES.map(function(m){
    var b = S.best[m.k];
    return '<a class="mode" href="#/quiz/' + m.k + '"><span class="ic">' + m.ic + '</span><span class="body"><h3>' + m.n + '</h3><span class="muted small">' + m.d + '</span></span><span class="best">' + (b!=null ? 'Best ' + b + '/10' : 'New') + '</span></a>';
  }).join('') + '</div>';
  h += '<h2>Trivia</h2><a class="card" href="#/trivia" style="display:block"><div class="kicker">Did you know</div><p class="serif" style="margin:0">' + esc(pick(FACTS).t) + '</p><p class="muted small" style="margin:10px 0 0">Tap for more ›</p></a>';
  view.innerHTML = h;
}

/* question builders */
function others(e, n, filt){ return shuffle(EPS.filter(function(x){ return x !== e && (!filt || filt(x)); })).slice(0,n); }
function uniqOpts(correct, pool, n){
  var out = [correct]; shuffle(pool).forEach(function(p){ if(out.length < n && out.indexOf(p) < 0) out.push(p); });
  return shuffle(out);
}
var ALL_WRITERS = []; var ALL_DIRS = []; var LEADS = [];
EPS.forEach(function(e){
  var w = writerLine(e); if(ALL_WRITERS.indexOf(w) < 0) ALL_WRITERS.push(w);
  var d = e.dir.join(' & '); if(ALL_DIRS.indexOf(d) < 0) ALL_DIRS.push(d);
  if(e.cast[0] && LEADS.indexOf(e.cast[0]) < 0) LEADS.push(e.cast[0]);
});
function titleQ(e, text, kicker, long){
  var opts = uniqOpts(e.t, others(e, 8).map(function(x){ return x.t; }), 4);
  return {k:kicker, q:text, long:long, opts:opts, a:e.t, ep:e};
}
var Q = {
  name: function(){ var e = pick(EPS); return titleQ(e, e.sum, 'Name that episode', e.sum.length > 140); },
  twist: function(){ var e = pick(EPS); return titleQ(e, e.tw, 'Which episode ends like this?', e.tw.length > 140); },
  dyk: function(){ var pool = EPS.filter(function(e){ return e.tr && e.tr.length > 45; }), e = pick(pool); return titleQ(e, e.tr, 'Which episode?', false); },
  writer: function(){ var e = pick(EPS), a = writerLine(e); return {k:'Writers', q:'Who wrote "' + e.t + '"?', opts:uniqOpts(a, ALL_WRITERS.filter(function(w){ return w !== a; }), 4), a:a, ep:e}; },
  director: function(){ var e = pick(EPS), a = e.dir.join(' & '); return {k:'Directors', q:'Who directed "' + e.t + '"?', opts:uniqOpts(a, ALL_DIRS.filter(function(w){ return w !== a; }), 4), a:a, ep:e}; },
  star: function(){ var e = pick(EPS.filter(function(x){ return x.cast.length; })), a = e.cast[0];
    return {k:'Who\'s in it?', q:'Who stars in "' + e.t + '"?', opts:uniqOpts(a, LEADS.filter(function(l){ return e.cast.indexOf(l) < 0; }), 4), a:a, ep:e}; },
  starEp: function(){ var e = pick(EPS.filter(function(x){ return x.cast.length; })), who = e.cast[0];
    var pool = others(e, 12, function(x){ return x.cast.indexOf(who) < 0; }).map(function(x){ return x.t; });
    return {k:'Who\'s in it?', q:'Which episode stars ' + who + '?', opts:uniqOpts(e.t, pool, 4), a:e.t, ep:e}; },
  year: function(){ var e = pick(EPS), y = year(e), ys = [1959,1960,1961,1962,1963,1964].filter(function(v){ return v !== y; });
    return {k:'On the air', q:'What year did "' + e.t + '" first air?', opts:uniqOpts(String(y), ys.map(String), 4).sort(), a:String(y), ep:e}; },
  season: function(){ var e = pick(EPS);
    return {k:'On the air', q:'Which season is "' + e.t + '" from?', opts:['Season 1','Season 2','Season 3','Season 4','Season 5'], a:'Season ' + e.s, ep:e}; }
};
var MODE_GEN = {
  name:['name'], twist:['twist'], dyk:['dyk'], cast:['star','starEp'], crew:['writer','director'], when:['year','season'],
  mix:['name','twist','dyk','writer','director','star','starEp','year','season','name','twist']
};
var QZ = null;
function newQuiz(mode){
  var gens = MODE_GEN[mode] || MODE_GEN.mix, qs = [], used = {}, tries = 0;
  while(qs.length < 10 && tries < 200){
    tries++; var q = Q[pick(gens)]();
    if(used[q.ep.id] || q.opts.length < 3) continue;
    used[q.ep.id] = true; qs.push(q);
  }
  return {mode:mode, qs:qs, i:0, score:0, ans:[], done:false};
}
function vQuiz(mode){
  var meta = MODES.filter(function(m){ return m.k === mode; })[0];
  if(!meta){ location.hash = '#/play'; return; }
  if(!QZ || QZ.mode !== mode) QZ = newQuiz(mode);
  if(QZ.done) return quizEnd(meta);
  var q = QZ.qs[QZ.i], answered = QZ.ans.length > QZ.i;
  var h = '<a class="back" href="#/play">‹ Play</a><div class="kicker">' + esc(meta.n) + ' · ' + (QZ.i+1) + ' of 10</div>';
  h += '<div class="q-prog">' + QZ.qs.map(function(_,i){ var a = QZ.ans[i]; return '<i class="' + (a===undefined ? (i===QZ.i?'n':'') : (a?'c':'w')) + '"></i>'; }).join('') + '</div>';
  h += '<div class="lbl" style="margin-top:4px">' + esc(q.k) + '</div><div class="q-text' + (q.long?' long':'') + '">' + esc(q.q) + '</div>';
  h += q.opts.map(function(o, i){
    var cls = '';
    if(answered){ if(o === q.a) cls = 'right'; else if(o === QZ.picked) cls = 'wrong'; else cls = 'dim'; }
    return '<button class="opt ' + cls + '" data-o="' + i + '"' + (answered?' disabled':'') + '>' + esc(o) + '</button>';
  }).join('');
  if(answered){
    var ok = QZ.ans[QZ.i];
    h += '<div class="verdict">' + (ok ? 'Correct.' : 'Not quite.') + ' <a href="#/ep/' + q.ep.id + '" style="border-bottom:1px solid var(--line2)">' + esc(q.ep.t) + '</a>, ' + se(q.ep) + ', ' + year(q.ep) + '.</div>';
    h += '<button class="btn solid block" id="next">' + (QZ.i === QZ.qs.length-1 ? 'See your score' : 'Next question') + '</button>';
  }
  view.innerHTML = h;
  $$('.opt').forEach(function(b){ b.onclick = function(){
    if(QZ.ans.length > QZ.i) return;
    var o = q.opts[+b.getAttribute('data-o')]; QZ.picked = o; var ok = o === q.a;
    QZ.ans.push(ok); if(ok) QZ.score++; rerender();
  }; });
  if($('#next')) $('#next').onclick = function(){
    QZ.picked = null;
    if(QZ.i === QZ.qs.length-1){ QZ.done = true;
      S.plays[mode] = (S.plays[mode]||0) + 1;
      if(S.best[mode] == null || QZ.score > S.best[mode]){ S.best[mode] = QZ.score; QZ.isBest = true; }
      save();
    } else QZ.i++;
    route();
  };
}
function quizEnd(meta){
  var s = QZ.score, msg = s === 10 ? 'Perfect. You may already live here.' : s >= 8 ? 'Sharp. Serling would nod.' : s >= 5 ? 'Not bad for a visitor.' : s >= 3 ? 'The signpost is up ahead. Keep watching.' : 'Lost between the shadow and the substance.';
  var h = '<a class="back" href="#/play">‹ Play</a><div class="kicker">' + esc(meta.n) + '</div>';
  h += '<div class="score"><div class="n">' + s + '/10</div><p class="serif">' + msg + '</p><p class="muted small">' + (QZ.isBest ? 'New best for this quiz.' : 'Best: ' + S.best[QZ.mode] + '/10') + '</p></div>';
  h += '<div class="row2"><button class="btn solid" id="again">Play again</button><a class="btn ghost" href="#/play">Other quizzes</a></div>';
  var missed = QZ.qs.filter(function(q,i){ return !QZ.ans[i]; });
  if(missed.length){
    h += '<h2>Worth a rewatch</h2>' + missed.map(function(q){ return epRow(q.ep); }).join('');
  }
  view.innerHTML = h;
  bindTicks(view);
  $('#again').onclick = function(){ QZ = newQuiz(QZ.mode); route(); };
}

/* ---------- TRIVIA deck ---------- */
var FACTS = [];
(function(){
  function cnt(name, role){ var p = PEOPLE[name]; return p && p[role] ? p[role].length : 0; }
  var serl = cnt('Rod Serling','Writer'), beau = cnt('Charles Beaumont','Writer'), math = cnt('Richard Matheson','Writer');
  var dirs = Object.keys(PEOPLE).filter(function(n){ return PEOPLE[n].Director; }).sort(function(a,b){ return PEOPLE[b].Director.length - PEOPLE[a].Director.length; });
  var s4 = EPS.filter(function(e){ return e.s === 4; }).length;
  FACTS.push({t:'Rod Serling wrote or co-wrote ' + serl + ' of the 156 episodes. Charles Beaumont is next with ' + beau + ', then Richard Matheson with ' + math + '.'});
  FACTS.push({t:dirs[0] + ' directed more episodes than anyone else: ' + PEOPLE[dirs[0]].Director.length + '.'});
  FACTS.push({t:'Season 4 was the hour-long season, with only ' + s4 + ' episodes. Every other season ran half-hour shows.'});
  FACTS.push({t:'The first episode, "Where Is Everybody?", aired on October 2, 1959. The last original broadcast, "The Bewitchin\' Pool," aired on June 19, 1964.'});
  FACTS.push({t:'Burgess Meredith and Jack Klugman each starred in four episodes.'});
  EPS.forEach(function(e){ if(e.tr) FACTS.push({t:e.tr, ep:e}); });
})();
var deck = null, deckI = 0;
function vTrivia(){
  if(!deck){ deck = shuffle(FACTS); deckI = 0; }
  var f = deck[deckI % deck.length];
  var h = '<a class="back" href="#/play">‹ Play</a><div class="kicker">Did you know · ' + ((deckI % deck.length)+1) + ' of ' + deck.length + '</div>';
  h += '<div class="card dyk pick"><p class="serif" style="font-size:19px;margin:0">' + esc(f.t) + '</p>' +
    (f.ep ? '<p style="margin:14px 0 0"><a class="muted small" href="#/ep/' + f.ep.id + '">' + esc(f.ep.t) + ' · ' + se(f.ep) + ' ›</a></p>' : '') + '</div>';
  h += '<div class="row2"><button class="btn ghost" id="prev">Back</button><button class="btn solid" id="nxt">Next</button></div>';
  view.innerHTML = h;
  $('#nxt').onclick = function(){ deckI++; route(); };
  $('#prev').onclick = function(){ deckI = (deckI - 1 + deck.length) % deck.length; route(); };
}

/* ---------- PEOPLE ---------- */
var PL = {tab:'Writer', q:''};
function vPeople(){
  var h = '<div class="seg" id="ptab">' + [['Writer','Writers'],['Director','Directors'],['Cast','Actors']].map(function(t){
    return '<button data-v="' + t[0] + '" class="' + (PL.tab===t[0]?'on':'') + '">' + t[1] + '</button>'; }).join('') + '</div>';
  h += '<input class="search" id="pq" type="search" placeholder="Search names" value="' + esc(PL.q) + '" autocomplete="off"><div id="plist"></div>';
  view.innerHTML = h;
  $$('#ptab button').forEach(function(b){ b.onclick = function(){ PL.tab = b.getAttribute('data-v'); $$('#ptab button').forEach(function(x){ x.classList.toggle('on', x===b); }); drawPeople(); }; });
  $('#pq').oninput = function(){ PL.q = this.value; drawPeople(); };
  drawPeople();
}
function drawPeople(){
  var t = PL.q.trim().toLowerCase();
  var names = Object.keys(PEOPLE).filter(function(n){
    var p = PEOPLE[n];
    var has = PL.tab === 'Writer' ? (p.Writer || p['Source story']) : p[PL.tab];
    return has && (!t || n.toLowerCase().indexOf(t) >= 0);
  });
  function c(n){ var p = PEOPLE[n]; return PL.tab === 'Writer' ? ((p.Writer||[]).length + (p['Source story']||[]).length) : p[PL.tab].length; }
  names.sort(function(a,b){ return c(b) - c(a) || a.split(' ').pop().localeCompare(b.split(' ').pop()); });
  var h = names.map(function(n){ var k = c(n);
    var seen = Object.keys(PEOPLE[n].eps).filter(function(id){ return S.w[id]; }).length;
    return '<a class="person" href="#/person/' + enc(n) + '"><span>' + esc(n) + '</span><span class="c">' + seen + '/' + k + ' seen</span></a>'; }).join('');
  $('#plist').innerHTML = h || '<div class="empty">No one by that name.</div>';
}
function vPerson(name){
  var p = PEOPLE[name];
  if(!p){ view.innerHTML = '<a class="back" href="#/people">‹ People</a><div class="empty">No one by that name.</div>'; return; }
  var ids = Object.keys(p.eps), seen = ids.filter(function(id){ return S.w[id]; }).length;
  var roleLbl = {Writer:'Wrote', 'Source story':'Source story', Director:'Directed', Cast:'Appeared in'};
  var h = '<a class="back" href="#/people">‹ People</a><div class="kicker">' + Object.keys(p.roles).map(function(r){ return roleLbl[r] + ' ' + p.roles[r]; }).join(' · ') + '</div><h1>' + esc(name) + '</h1>';
  h += '<div class="card"><div class="bar"><i style="width:' + (seen/ids.length*100).toFixed(1) + '%"></i></div><div class="count-line">' + seen + ' of ' + ids.length + ' seen</div></div>';
  ['Writer','Source story','Director','Cast'].forEach(function(r){
    if(!p[r]) return;
    h += '<h2>' + roleLbl[r] + '</h2>' + p[r].map(function(id){ return epRow(BY[id]); }).join('');
  });
  view.innerHTML = h;
  bindTicks(view, function(){ rerender(); });
}

/* ---------- LOG ---------- */
function vLog(){
  var wc = watchedCount(), rated = Object.keys(S.r), avg = rated.length ? (rated.reduce(function(a,id){ return a + S.r[id]; },0)/rated.length).toFixed(1) : '–';
  var plays = 0; for(var k in S.plays) plays += S.plays[k];
  var h = '<div class="stats"><div class="stat"><b>' + wc + '</b><span>Seen</span></div><div class="stat"><b>' + rated.length + '</b><span>Rated</span></div><div class="stat"><b>' + avg + '</b><span>Avg ★</span></div><div class="stat"><b>' + plays + '</b><span>Quizzes</span></div></div>';
  h += '<div class="lbl">By season</div>' + [1,2,3,4,5].map(function(s){ var all = EPS.filter(function(e){ return e.s===s; }), w = watchedCount(all);
    return '<div style="display:flex;align-items:center;margin:8px 0"><span class="small" style="width:76px">Season ' + s + '</span><div class="bar" style="flex:1"><i style="width:' + (w/all.length*100).toFixed(1) + '%"></i></div><span class="muted small" style="width:56px;text-align:right;font-family:var(--mono)">' + w + '/' + all.length + '</span></div>'; }).join('');
  h += '<h2>My Top 10</h2><div class="top10">';
  if(!S.top.length) h += '<div class="empty">Open any episode and tap "Add to my Top 10."</div>';
  h += S.top.map(function(id, i){ var e = BY[id]; if(!e) return '';
    return '<div class="ep"><span class="rank">' + (i+1) + '</span><a class="body" href="#/ep/' + e.id + '"><div class="t">' + esc(e.t) + '</div><div class="m">' + se(e) + ' · ' + year(e) + (S.r[id] ? ' · ' + starStr(S.r[id]) : '') + '</div></a>' +
      '<button class="mv" data-up="' + i + '" aria-label="Move up">▲</button><button class="mv" data-dn="' + i + '" aria-label="Move down">▼</button><button class="mv" data-rm="' + i + '" aria-label="Remove">✕</button></div>'; }).join('');
  h += '</div>';
  var rl = rated.sort(function(a,b){ return S.r[b] - S.r[a] || BY[a].no - BY[b].no; });
  h += '<h2>My ratings</h2>' + (rl.length ? rl.map(function(id){ return epRow(BY[id]); }).join('') : '<div class="empty">Rate an episode from its page.</div>');
  var nl = Object.keys(S.n).filter(function(id){ return BY[id]; }).sort(function(a,b){ return BY[a].no - BY[b].no; });
  if(nl.length) h += '<h2>My notes</h2>' + nl.map(function(id){ var e = BY[id]; return '<a class="card" style="display:block" href="#/ep/' + id + '"><div class="kicker">' + se(e) + ' · ' + esc(e.t) + '</div><div class="serif" style="font-size:15px">' + esc(S.n[id]) + '</div></a>'; }).join('');
  h += '<h2>Backup</h2><div class="card"><p class="small muted" style="margin-top:0">Everything is saved on this phone only. Export a backup now and then, and import it to restore or move to a new phone.</p>' +
    '<div class="row2"><button class="btn" id="exp">Export</button><button class="btn" id="imp">Import</button></div><input type="file" id="file" accept="application/json,.json" style="display:none">' +
    '<div class="rule"></div><button class="btn ghost block" id="reset">Erase everything</button></div>';
  h += '<p class="muted small" style="text-align:center;margin-top:24px;line-height:1.6">An unofficial fan guide to the original 1959–64 series.<br>Summaries and trivia are written for this app. Not affiliated with CBS or the Serling estate.</p>';
  view.innerHTML = h;
  bindTicks(view);
  function mv(i, d){ var j = i + d; if(j < 0 || j >= S.top.length) return; var t = S.top[i]; S.top[i] = S.top[j]; S.top[j] = t; save(); rerender(); }
  $$('[data-up]').forEach(function(b){ b.onclick = function(){ mv(+b.getAttribute('data-up'), -1); }; });
  $$('[data-dn]').forEach(function(b){ b.onclick = function(){ mv(+b.getAttribute('data-dn'), 1); }; });
  $$('[data-rm]').forEach(function(b){ b.onclick = function(){ S.top.splice(+b.getAttribute('data-rm'),1); save(); rerender(); }; });
  $('#exp').onclick = exportData;
  $('#imp').onclick = function(){ $('#file').click(); };
  $('#file').onchange = function(){ var f = this.files && this.files[0]; if(f) importData(f); this.value = ''; };
  $('#reset').onclick = function(){ if(confirm('Erase your seen list, ratings, notes, Top 10 and quiz scores? This can\'t be undone.')){ S = blank(); save(); toast('Erased'); route(); } };
}
function exportData(){
  var data = JSON.stringify({app:'5th-dimension', version:1, exported:new Date().toISOString(), data:S}, null, 1);
  var name = '5th-dimension-backup-' + new Date().toISOString().slice(0,10) + '.json';
  try{
    var file = new File([data], name, {type:'application/json'});
    if(navigator.canShare && navigator.canShare({files:[file]})){ navigator.share({files:[file], title:'5th Dimension backup'}).catch(function(){}); return; }
  }catch(e){}
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type:'application/json'})); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast('Backup saved');
}
function importData(f){
  var rd = new FileReader();
  rd.onload = function(){
    try{
      var o = JSON.parse(rd.result), d = o && o.data ? o.data : o;
      if(!d || typeof d !== 'object' || !d.w) throw new Error('bad');
      var s = blank(); for(var k in s){ if(d[k] !== undefined) s[k] = d[k]; }
      S = s; save(); toast('Backup restored'); route();
    }catch(e){ toast('That file isn\'t a 5th Dimension backup'); }
  };
  rd.readAsText(f);
}

/* ---------- no zoom ---------- */
document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
document.addEventListener('dblclick', function(e){ e.preventDefault(); }, {passive:false});
var lastTouch = 0;
document.addEventListener('touchend', function(e){ var now = Date.now(); if(now - lastTouch <= 300 && !(e.target.closest && e.target.closest('input,textarea,select'))) e.preventDefault(); lastTouch = now; }, {passive:false});

/* ---------- boot ---------- */
$$('.spiral-path').forEach(function(p){ if(!p.getAttribute('d')) p.setAttribute('d', spiralD(4,44)); });
route();
if('serviceWorker' in navigator && location.protocol === 'https:'){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
window.__fd = {S:function(){ return S; }, EPS:EPS, PEOPLE:PEOPLE, newQuiz:newQuiz};
})();
