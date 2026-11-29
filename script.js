
const K='keepkup:v1',$=s=>document.querySelector(s);
const TH=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const EC=['อาหาร','เดินทาง','ค่าขนม','เงินสำรอง','อื่นๆ'],IC=['เงินเดือน','เงินพิเศษ','อื่นๆ'],COL=['#6FB28C','#F2C078','#8FB8DE','#E5A0A0','#B9A5D8','#C9C9A0'];
const def=()=>({name:'ผู้ใช้',notify:false,daily:300,split:{'อาหาร':40,'เดินทาง':20,'ค่าขนม':15,'เงินสำรอง':25},monthly:9000,tx:[],goals:[],rec:[]});
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}S=Object.assign(def(),S||{});
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>iso(new Date());
const fmt=n=>'฿'+Math.round(n).toLocaleString('th-TH'),sum=(a,f=x=>x.amt)=>a.reduce((s,x)=>s+f(x),0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),uid=()=>Math.random().toString(36).slice(2,9);
const ymL=ym=>TH[+ym.slice(5)-1]+' '+(+ym.slice(0,4)+543),dL=k=>{const[y,m,d]=k.split('-');return +d+' '+TH[m-1]+' '+(+y+543)};
const shift=(ym,d)=>{let[y,m]=ym.split('-').map(Number);m+=d;if(m<1){m=12;y--}if(m>12){m=1;y++}return y+'-'+pad(m)};
let U={tab:'home',ym:today().slice(0,7),mode:'list',day:today()};
const inM=(ym,t='e')=>S.tx.filter(x=>x.type===t&&x.date.startsWith(ym));
const bal=()=>sum(S.tx.filter(x=>x.type==='i'))-sum(S.tx.filter(x=>x.type==='e'))-sum(S.goals,g=>g.saved);
const bar=(p,plain)=>`<div class="bar"><i class="${plain?'':p>=1?'bad':p>=.8?'warn':''}" style="width:${Math.min(100,Math.max(0,p*100))}%"></i></div>`;
const row=t=>`<div class="row" data-a="tx" data-id="${t.id}"><span class="ic ${t.type}">${t.cat[0]}</span><div class="g"><b>${t.cat}</b><small>${t.rec?'🔁 ':''}${esc(t.note||'')}${t.note?' · ':''}${dL(t.date)}</small></div><b class="${t.type}">${t.type==='i'?'+':'−'}${fmt(t.amt)}</b></div>`;
const mnav=()=>`<div class="mn"><button data-a="mp" aria-label="เดือนก่อน">‹</button><b>${ymL(U.ym)}</b><button data-a="mn" aria-label="เดือนถัดไป">›</button></div>`;
const empty=m=>`<p class="empty">${m}</p>`;
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(tt);tt=setTimeout(()=>t.style.display='none',3200)}
function notify(m){toast(m);try{if(S.notify&&'Notification'in window&&Notification.permission==='granted')new Notification('KeepKup',{body:m})}catch(e){}}
function checkBudget(cat){const ex=S.tx.filter(x=>x.type==='e'&&x.date===today()),p=sum(ex)/S.daily,pc=S.split[cat];let cp=0;if(pc){const b=S.daily*pc/100;cp=b?sum(ex.filter(x=>x.cat===cat))/b:0}
if(p>=1)notify('🚨 ใช้เงินเกินงบรายวันแล้ว ('+fmt(sum(ex))+' / '+fmt(S.daily)+')');else if(p>=.8)notify('⚠️ ใช้เงินถึง '+Math.round(p*100)+'% ของงบรายวันแล้ว');else if(cp>=.8)notify('⚠️ หมวด'+cat+'ใช้ถึง '+Math.round(cp*100)+'% ของงบวันนี้')}
const close=()=>$('#modal').classList.remove('on'),val=id=>$('#'+id).value;
function modal(title,body,onSave,del,label='บันทึก'){const m=$('#modal');m.innerHTML=`<div class="sheet"><h3>${title}</h3>${body}<div class="btns">${del?'<button class="btn danger" id="mdel">ลบ</button>':''}<button class="btn ghost" id="mc">ยกเลิก</button><button class="btn" id="ms">${label}</button></div></div>`;m.classList.add('on');
$('#mc').onclick=close;m.onclick=e=>{if(e.target===m)close()};$('#ms').onclick=()=>{if(onSave()!==false)close()};if(del)$('#mdel').onclick=()=>{del();close()}}
function txModal(id,date){const t=S.tx.find(x=>x.id===id)||{type:'e',amt:'',cat:'อาหาร',date:date||today(),note:''};let ty=t.type;
const opts=y=>(y==='e'?EC:IC).map(c=>`<option ${c===t.cat?'selected':''}>${c}</option>`).join('');
modal(id?'แก้ไขรายการ':'เพิ่มรายการ',`<div class="seg"><button data-ty="e" class="${ty==='e'?'on':''}">รายจ่าย</button><button data-ty="i" class="${ty==='i'?'on':''}">รายรับ</button></div><label>จำนวนเงิน (บาท)<input id="f_amt" type="number" inputmode="decimal" min="0" value="${t.amt}"></label><label>หมวดหมู่<select id="f_cat">${opts(ty)}</select></label><label>วันที่<input id="f_date" type="date" value="${t.date}"></label><label>บันทึกช่วยจำ<input id="f_note" value="${esc(t.note)}"></label>`,()=>{
const amt=+val('f_amt'),date=val('f_date'),cat=val('f_cat'),note=val('f_note').trim();
if(!(amt>0)){toast('กรุณากรอกจำนวนเงินให้ถูกต้อง');return false}if(!date){toast('กรุณาเลือกวันที่');return false}
if(id)Object.assign(t,{type:ty,amt,cat,date,note});else S.tx.push({id:uid(),type:ty,amt,cat,date,note});
save();render();if(ty==='e'&&date===today())checkBudget(cat)},id&&(()=>{S.tx=S.tx.filter(x=>x.id!==id);save();render();toast('ลบรายการแล้ว')}));
$('#modal').querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{ty=b.dataset.ty;$('#modal').querySelectorAll('[data-ty]').forEach(x=>x.classList.toggle('on',x===b));$('#f_cat').innerHTML=opts(ty)})}
function goalModal(id){const g=S.goals.find(x=>x.id===id)||{name:'',target:'',saved:0};
modal(id?'แก้ไขเป้าหมาย':'ตั้งเป้าหมายการออม',`<label>ชื่อเป้าหมาย<input id="f_n" value="${esc(g.name)}" placeholder="เช่น ซื้อ iPad"></label><label>เป้าหมาย (บาท)<input id="f_t" type="number" inputmode="decimal" value="${g.target}"></label>${id?`<label>ออมแล้ว (บาท)<input id="f_s" type="number" inputmode="decimal" value="${g.saved}"></label>`:''}`,()=>{
const name=val('f_n').trim(),target=+val('f_t');if(!name||!(target>0)){toast('กรุณากรอกชื่อและจำนวนเป้าหมาย');return false}
if(id)Object.assign(g,{name,target,saved:Math.max(0,+val('f_s')||0)});else S.goals.push({id:uid(),name,target,saved:0});save();render()},id&&(()=>{S.goals=S.goals.filter(x=>x.id!==id);save();render();toast('ลบเป้าหมายแล้ว เงินออมกลับเข้ายอดคงเหลือ')}))}
function depModal(id){const g=S.goals.find(x=>x.id===id);modal('ฝากเงินเข้า “'+esc(g.name)+'”',`<small>ยอดคงเหลือ ${fmt(bal())}</small><label>จำนวนเงิน (บาท)<input id="f_a" type="number" inputmode="decimal"></label>`,()=>{
const a=+val('f_a');if(!(a>0)){toast('กรุณากรอกจำนวนเงิน');return false}if(a>bal()){toast('ยอดเงินคงเหลือไม่พอ');return false}
g.saved+=a;save();render();toast(g.saved>=g.target?'🎉 ถึงเป้าหมายแล้ว!':'ฝากเงินสำเร็จ')},null,'ฝากเงิน')}
function backup(){const j=JSON.stringify(S);modal('สำรอง / นำเข้าข้อมูล',`<small>คัดลอกข้อความนี้เก็บไว้ หรือวางข้อมูลที่สำรองไว้แล้วกด “นำเข้า”</small><textarea id="f_j">${esc(j)}</textarea><button class="btn ghost sm" id="cp" style="margin-top:8px">คัดลอก</button>`,()=>{
try{const d=JSON.parse(val('f_j'));if(!Array.isArray(d.tx)||!Array.isArray(d.goals))throw 0;S=Object.assign(def(),d);save();render();toast('นำเข้าข้อมูลสำเร็จ')}catch(e){toast('รูปแบบข้อมูลไม่ถูกต้อง');return false}},null,'นำเข้า');
$('#cp').onclick=()=>{$('#f_j').select();navigator.clipboard?.writeText(j).then(()=>toast('คัดลอกแล้ว'),()=>toast('กดค้างเพื่อคัดลอกข้อความ'))}}
function sample(){const d=new Date(),mk=(n,t,amt,cat,note)=>{const x=new Date(d);x.setDate(d.getDate()-n);S.tx.push({id:uid(),type:t,amt,cat,date:iso(x),note})};
mk(24,'i',25000,'เงินเดือน','เงินเดือน');mk(8,'i',1500,'เงินพิเศษ','งานพิเศษ');
for(let i=0;i<24;i++){mk(i,'e',60+(i*37)%90,'อาหาร','มื้อกลางวัน');if(i%2==0)mk(i,'e',20+(i*13)%40,'เดินทาง','รถไฟฟ้า');if(i%3==0)mk(i,'e',35+(i*7)%45,'ค่าขนม','ชานมไข่มุก')}
mk(0,'e',70,'อาหาร','มื้อเย็น');S.goals.push({id:uid(),name:'ซื้อ iPad',target:20000,saved:4500},{id:uid(),name:'ท่องเที่ยวญี่ปุ่น',target:50000,saved:8000});save();toast('โหลดข้อมูลตัวอย่างแล้ว')}
const goal=g=>{const p=g.saved/g.target;return `<div class="goal"><div class="sp"><b>${esc(g.name)}</b><span>${Math.round(p*100)}%</span></div>${bar(p,1)}<div class="sp"><small>${fmt(g.saved)} / ${fmt(g.target)}</small><span><button class="btn sm" data-a="dep" data-id="${g.id}">ฝากเงิน</button> <button class="btn sm ghost" data-a="goal" data-id="${g.id}">แก้ไข</button></span></div></div>`};
const WD=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'],P=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const recMatch=(r,d)=>r.freq==='w'?d.getDay()===r.day:d.getDate()===Math.min(r.day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate());
function applyRec(){let n=0,le='';const end=today();
S.rec.forEach(r=>{if(r.start>end)return;const d=P(r.last||r.start);if(r.last)d.setDate(d.getDate()+1);
for(let i=0;i<1100&&iso(d)<=end;i++,d.setDate(d.getDate()+1)){if(recMatch(r,d)){S.tx.push({id:uid(),type:r.type,amt:r.amt,cat:r.cat,date:iso(d),note:r.note,rec:r.id});n++;if(r.type==='e'&&iso(d)===end)le=r.cat}}r.last=end});
if(n){save();toast('🔁 บันทึกรายการอัตโนมัติ '+n+' รายการ');if(le)checkBudget(le)}else save();return n}
function recModal(id){const r=S.rec.find(x=>x.id===id)||{type:'i',amt:'',cat:'เงินเดือน',freq:'m',day:25,start:today(),note:''};let ty=r.type,fq=r.freq;
const co=y=>(y==='e'?EC:IC).map(c=>`<option ${c===r.cat?'selected':''}>${c}</option>`).join('');
const dopt=f=>f==='w'?WD.map((w,i)=>`<option value="${i}" ${i===r.day?'selected':''}>วัน${w}</option>`).join(''):[...Array(31)].map((_,i)=>`<option value="${i+1}" ${i+1===r.day?'selected':''}>วันที่ ${i+1}</option>`).join('');
modal(id?'แก้ไขรายการอัตโนมัติ':'เพิ่มรายการอัตโนมัติ',`<div class="seg"><button data-ty="e" class="${ty==='e'?'on':''}">รายจ่าย</button><button data-ty="i" class="${ty==='i'?'on':''}">รายรับ</button></div><label>จำนวนเงิน (บาท)<input id="f_amt" type="number" inputmode="decimal" value="${r.amt}"></label><label>หมวดหมู่<select id="f_cat">${co(ty)}</select></label><label>ความถี่<select id="f_fq"><option value="w" ${fq==='w'?'selected':''}>ทุกสัปดาห์</option><option value="m" ${fq==='m'?'selected':''}>ทุกเดือน</option></select></label><label>วันที่เกิดรายการ<select id="f_day">${dopt(fq)}</select></label><label>เริ่มตั้งแต่<input id="f_st" type="date" value="${r.start}"></label><label>บันทึกช่วยจำ<input id="f_note" value="${esc(r.note)}" placeholder="เช่น เงินเดือน, ค่าห้อง"></label><small>ระบบจะบันทึกให้เองเมื่อถึงกำหนด และตามย้อนหลังให้ถ้าไม่ได้เปิดแอปหลายวัน</small>`,()=>{
const amt=+val('f_amt'),start=val('f_st');if(!(amt>0)){toast('กรุณากรอกจำนวนเงินให้ถูกต้อง');return false}if(!start){toast('กรุณาเลือกวันเริ่มต้น');return false}
const v={type:ty,amt,cat:val('f_cat'),freq:val('f_fq'),day:+val('f_day'),start,note:val('f_note').trim()};
if(id){Object.assign(r,v);if(r.last&&r.start>r.last){const p=P(r.start);p.setDate(p.getDate()-1);r.last=iso(p)}}else S.rec.push({id:uid(),last:'',...v});
save();const n=applyRec();render();if(!n)toast('บันทึกรายการอัตโนมัติแล้ว')},id&&(()=>{S.rec=S.rec.filter(x=>x.id!==id);save();render();toast('ลบแล้ว รายการที่บันทึกไปก่อนหน้ายังอยู่')}));
$('#modal').querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{ty=b.dataset.ty;$('#modal').querySelectorAll('[data-ty]').forEach(x=>x.classList.toggle('on',x===b));$('#f_cat').innerHTML=co(ty)});
$('#f_fq').onchange=e=>{fq=e.target.value;$('#f_day').innerHTML=dopt(fq)}}
const recCard=()=>`<div class="card" style="margin-top:12px"><div class="sp"><b>🔁 รายการอัตโนมัติ</b><button class="lnk" data-a="recadd">+ เพิ่ม</button></div>${S.rec.map(r=>`<div class="row" data-a="rec" data-id="${r.id}"><span class="ic ${r.type}">${r.cat[0]}</span><div class="g"><b>${r.cat}${r.note?' · '+esc(r.note):''}</b><small>${r.freq==='w'?'ทุกสัปดาห์ วัน'+WD[r.day]:'ทุกเดือน วันที่ '+r.day}</small></div><b class="${r.type}">${r.type==='i'?'+':'−'}${fmt(r.amt)}</b></div>`).join('')||empty('ตั้งเงินเดือนหรือค่าใช้จ่ายประจำให้บันทึกเองอัตโนมัติ')}</div>`;
const V={};
V.home=()=>{const t=today(),ym=t.slice(0,7),sp=sum(S.tx.filter(x=>x.type==='e'&&x.date===t)),p=sp/S.daily,rec=[...S.tx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
return `<p class="hi">สวัสดี ${esc(S.name)} 👋</p><div class="card bal"><small>เงินคงเหลือ</small><h1>${fmt(bal())}</h1><div class="tri"><div><small>รายรับเดือนนี้</small><b class="i">${fmt(sum(inM(ym,'i')))}</b></div><div><small>รายจ่ายเดือนนี้</small><b class="e">${fmt(sum(inM(ym)))}</b></div><div><small>เงินออม</small><b>${fmt(sum(S.goals,g=>g.saved))}</b></div></div></div>
<div class="grid"><div class="card"><div class="sp"><b>งบวันนี้</b><span>${fmt(sp)} / ${fmt(S.daily)}</span></div>${bar(p)}${p>=1?'<p class="al bad">ใช้เกินงบรายวันแล้ว</p>':p>=.8?'<p class="al">⚠️ ใช้ไปแล้ว '+Math.round(p*100)+'% ของงบรายวัน</p>':'<small>เหลือใช้ได้อีก '+fmt(S.daily-sp)+'</small>'}</div>
<div class="card"><div class="sp"><b>เป้าหมายการออม</b><button class="lnk" data-a="goaladd">+ เพิ่ม</button></div>${S.goals.map(goal).join('')||empty('ตั้งเป้าหมายแรกเพื่อเริ่มออมเงิน')}</div></div>
<div class="card"><div class="sp"><b>รายการล่าสุด</b><button class="lnk" data-a="tab" data-t="list">ดูทั้งหมด</button></div>${rec.map(row).join('')||empty('ยังไม่มีรายการ กด + เพิ่มรายการแรก')+'<p style="text-align:center"><button class="btn ghost sm" data-a="sample">ลองใช้ข้อมูลตัวอย่าง</button></p>'}</div>`};
function cal(){const[y,m]=U.ym.split('-').map(Number),f=new Date(y,m-1,1).getDay(),n=new Date(y,m,0).getDate();
let h=['อา','จ','อ','พ','พฤ','ศ','ส'].map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(f);
for(let d=1;d<=n;d++){const k=U.ym+'-'+pad(d),a=S.tx.filter(x=>x.date===k);h+=`<button class="d ${k===U.day?'sel':''} ${k===today()?'td':''}" data-a="day" data-d="${k}">${d}<u>${a.some(x=>x.type==='i')?'<s></s>':''}${a.some(x=>x.type==='e')?'<s class="e"></s>':''}</u></button>`}
const dl=S.tx.filter(x=>x.date===U.day);
return `<div class="card"><div class="cal">${h}</div><small>● รายรับ <span class="e">● รายจ่าย</span></small></div><div class="card"><div class="sp"><b>${dL(U.day)}</b><button class="lnk" data-a="addtx" data-d="${U.day}">+ เพิ่ม</button></div>${dl.length?`<small class="i">รับ ${fmt(sum(dl.filter(x=>x.type==='i')))}</small> <small class="e">จ่าย ${fmt(sum(dl.filter(x=>x.type==='e')))}</small>`:''}${dl.map(row).join('')||empty('ไม่มีรายการในวันนี้')}</div>`}
V.list=()=>{const a=S.tx.filter(x=>x.date.startsWith(U.ym)).sort((x,y)=>y.date.localeCompare(x.date));
return `<div class="seg"><button data-a="mode" data-m="list" class="${U.mode==='list'?'on':''}">รายการ</button><button data-a="mode" data-m="cal" class="${U.mode==='cal'?'on':''}">ปฏิทิน</button></div>${mnav()}`+(U.mode==='cal'?cal():`<div class="three"><div class="card"><small>รายรับ</small><b class="i">${fmt(sum(a.filter(x=>x.type==='i')))}</b></div><div class="card"><small>รายจ่าย</small><b class="e">${fmt(sum(a.filter(x=>x.type==='e')))}</b></div><div class="card"><small>สุทธิ</small><b>${fmt(sum(a.filter(x=>x.type==='i'))-sum(a.filter(x=>x.type==='e')))}</b></div></div>${recCard()}<div class="card" style="margin-top:12px">${a.map(row).join('')||empty('ไม่มีรายการในเดือนนี้')}</div>`)};
V.budget=()=>{const t=today(),ym=t.slice(0,7),te=S.tx.filter(x=>x.type==='e'&&x.date===t),mex=inM(ym),ms=sum(mex),cs=Object.keys(S.split);
return `<div class="card"><b>วงเงินใช้จ่ายรายวัน</b><label>บาทต่อวัน<input id="b_d" type="number" inputmode="decimal" value="${S.daily}"></label><p style="margin:14px 0 4px"><b>แบ่งงบรายวัน (รวม 100%)</b></p>${cs.map(c=>{const b=S.daily*S.split[c]/100,s=sum(te.filter(x=>x.cat===c));return `<div class="cb"><div class="sp"><span>${c}</span><span><input class="pc" data-c="${c}" type="number" value="${S.split[c]}">% = ${fmt(b)}</span></div>${bar(b?s/b:0)}<small>วันนี้ใช้ ${fmt(s)}</small></div>`}).join('')}<div class="btns"><button class="btn" data-a="savebud">บันทึกงบรายวัน</button></div></div>
<div class="card"><b>งบรายเดือน ${ymL(ym)}</b><label>งบรวมต่อเดือน (บาท)<input id="b_m" type="number" inputmode="decimal" value="${S.monthly}"></label>${bar(ms/S.monthly)}<div class="sp"><small>ใช้ไป ${fmt(ms)} จาก ${fmt(S.monthly)}</small><small>เหลือ ${fmt(S.monthly-ms)}</small></div>${cs.map(c=>{const b=S.monthly*S.split[c]/100,s=sum(mex.filter(x=>x.cat===c));return `<div class="cb"><div class="sp"><span>${c}</span><small>${fmt(s)} / ${fmt(b)}</small></div>${bar(b?s/b:0)}</div>`}).join('')}<div class="btns"><button class="btn" data-a="savemon">บันทึกงบรายเดือน</button></div></div>`};
V.stats=()=>{const ym=U.ym,ex=inM(ym),tot=sum(ex),inc=sum(inM(ym,'i')),by={};ex.forEach(x=>by[x.cat]=(by[x.cat]||0)+x.amt);const en=Object.entries(by).sort((a,b)=>b[1]-a[1]),C=314.16;let off=0;
const arcs=en.map(([c,v],i)=>{const l=v/tot*C,s=`<circle r="50" cx="70" cy="70" fill="none" stroke="${COL[i%6]}" stroke-width="22" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=l;return s}).join('');
const dn=['อา','จ','อ','พ','พฤ','ศ','ส'],w=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{l:dn[d.getDay()],v:sum(S.tx.filter(x=>x.type==='e'&&x.date===iso(d)))}}),mx=Math.max(1,...w.map(x=>x.v));
const ms=[...Array(6)].map((_,i)=>{const k=shift(today().slice(0,7),i-5);return{l:TH[+k.slice(5)-1].slice(0,3),i:sum(inM(k,'i')),e:sum(inM(k))}}),mm=Math.max(1,...ms.flatMap(x=>[x.i,x.e]));
const days=ym===today().slice(0,7)?new Date().getDate():new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();
return mnav()+`<div class="three"><div class="card"><small>เฉลี่ยต่อวัน</small><b>${fmt(tot/days)}</b></div><div class="card"><small>อัตราการออม</small><b>${inc?Math.round((inc-tot)/inc*100)+'%':'-'}</b></div><div class="card"><small>หมวดสูงสุด</small><b>${en[0]?en[0][0]:'-'}</b></div></div>
<div class="grid" style="margin-top:12px"><div class="card"><b>สัดส่วนรายจ่าย</b>${tot?`<svg viewBox="0 0 140 140" style="width:170px;display:block;margin:6px auto">${arcs}<text x="70" y="68" text-anchor="middle" font-size="9" fill="currentColor">รวม</text><text x="70" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${fmt(tot)}</text></svg><div class="legend">${en.map(([c,v],i)=>`<div><i style="background:${COL[i%6]}"></i><span>${c}</span><b>${fmt(v)}</b><small>${Math.round(v/tot*100)}%</small></div>`).join('')}</div>`:empty('ยังไม่มีรายจ่ายในเดือนนี้')}</div>
<div class="card"><b>รายจ่าย 7 วันล่าสุด</b><div class="bars" style="margin-top:8px">${w.map(x=>`<div><div class="tr"><i class="x" style="height:${x.v/mx*100}%"></i></div><small>${x.l}</small></div>`).join('')}</div></div></div>
<div class="card"><b>รายรับ–รายจ่าย 6 เดือน</b><div class="bars" style="margin-top:8px">${ms.map(x=>`<div><div class="tr"><i style="height:${x.i/mm*100}%"></i><i class="x" style="height:${x.e/mm*100}%"></i></div><small>${x.l}</small></div>`).join('')}</div><small>เขียว = รายรับ · แดง = รายจ่าย</small></div>`};
V.settings=()=>`<div class="card"><b>ข้อมูลผู้ใช้งาน</b><label>ชื่อที่แสดง<input id="s_n" value="${esc(S.name)}" maxlength="30"></label><div class="btns"><button class="btn" data-a="savename">บันทึกชื่อ</button></div></div>
<div class="card"><div class="sp"><div><b>แจ้งเตือนเมื่อใช้ถึง 80%</b><br><small>แสดงข้อความในแอปเสมอ และแจ้งเตือนของระบบเมื่อเปิดใช้</small></div><button class="btn sm ${S.notify?'':'ghost'}" data-a="notif">${S.notify?'เปิดอยู่':'ปิดอยู่'}</button></div></div>
<div class="card"><b>จัดการข้อมูล</b><div class="btns" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn ghost" data-a="bk">สำรอง / นำเข้าข้อมูล</button><button class="btn ghost" data-a="sample">โหลดข้อมูลตัวอย่าง</button><button class="btn danger" data-a="reset">ล้างข้อมูลทั้งหมด</button></div></div>
<div class="card"><small>KeepKup เวอร์ชัน 1.0 · ข้อมูลทั้งหมดเก็บในอุปกรณ์ของคุณเท่านั้น ไม่ส่งออกไปที่ใด</small></div>`;
const IconP={home:'<path d="M3 11l9-8 9 8v10H3z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',budget:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>',stats:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'};
const TABS=[['home','หน้าหลัก'],['list','รายการ'],['budget','งบ'],['stats','สถิติ'],['settings','ตั้งค่า']];
function render(){$('#app').innerHTML=V[U.tab]();$('#nav').innerHTML=TABS.map(([k,l])=>`<button data-a="tab" data-t="${k}" class="${U.tab===k?'on':''}"><svg viewBox="0 0 24 24">${IconP[k]}</svg>${l}</button>`).join('')}
async function notif(){if(S.notify)S.notify=false;else if('Notification'in window){try{S.notify=(await Notification.requestPermission())==='granted'}catch(e){}if(!S.notify)toast('ไม่ได้รับอนุญาตแจ้งเตือนของระบบ ยังแสดงข้อความในแอปตามปกติ')}else toast('อุปกรณ์นี้ไม่รองรับการแจ้งเตือนของระบบ');save();render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
switch(a){
case'tab':U.tab=b.dataset.t;scrollTo(0,0);break;
case'addtx':return txModal(null,b.dataset.d);case'tx':return txModal(id);
case'mp':U.ym=shift(U.ym,-1);U.day=U.ym+'-01';break;case'mn':U.ym=shift(U.ym,1);U.day=U.ym+'-01';break;
case'mode':U.mode=b.dataset.m;break;case'day':U.day=b.dataset.d;break;
case'recadd':return recModal();case'rec':return recModal(id);case'goaladd':return goalModal();case'goal':return goalModal(id);case'dep':return depModal(id);
case'savebud':{const d=+val('b_d'),sp={};let t=0;document.querySelectorAll('.pc').forEach(i=>{sp[i.dataset.c]=+i.value||0;t+=sp[i.dataset.c]});
if(!(d>0))return toast('กรุณากรอกวงเงินรายวัน');if(Math.round(t)!==100)return toast('เปอร์เซ็นต์รวมต้องเท่ากับ 100 (ตอนนี้ '+t+')');S.daily=d;S.split=sp;save();toast('บันทึกงบรายวันแล้ว');break}
case'savemon':{const m=+val('b_m');if(!(m>0))return toast('กรุณากรอกงบรายเดือน');S.monthly=m;save();toast('บันทึกงบรายเดือนแล้ว');break}
case'savename':S.name=val('s_n').trim()||'ผู้ใช้';save();toast('บันทึกชื่อแล้ว');break;
case'notif':return notif();case'bk':return backup();case'sample':sample();break;
case'reset':return modal('ล้างข้อมูลทั้งหมด?','<p>รายการ เป้าหมาย และการตั้งค่าทั้งหมดจะถูกลบ และกู้คืนไม่ได้</p>',()=>{S=def();save();render();toast('ล้างข้อมูลแล้ว')},null,'ล้างข้อมูล')}
render()});
applyRec();render();document.addEventListener('visibilitychange',()=>{if(!document.hidden){applyRec();render()}});
