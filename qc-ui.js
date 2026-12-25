/* ไอคอนเส้น + การ์ดรายงาน ใช้ร่วมกันทุกหน้าของแอป QC (หน้าตาใหม่ v2) — ไม่มีการอ่าน/เขียนข้อมูลในไฟล์นี้
   แก้ไฟล์นี้หรือ qc-look.css แล้วต้องเพิ่มเลข ?v= ในทุกหน้าที่โหลดด้วย (กันเครื่องที่แคชไฟล์เก่าไว้) */
const QC_ICONS = {
  home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  track:'<path d="M4 6h16M4 12h10M4 18h7"/><path d="M15.5 17.500l2 2 3.5-4"/>',
  gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  edit:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>', check:'<path d="M5 12.500l4.5 4.500L19 7.5"/>',
  alert:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500v5.500M12 16.200v.3"/>',
  back:'<path d="M15 5.500L8.5 12l6.5 6.5"/>', arrow:'<path d="M5 12h14M13.5 6.500L19 12l-5.5 5.5"/>',
  moon:'<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600L7 7M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>',
  send:'<path d="M20 4L3.5 10.500l6.5 3 3 6.500z"/><path d="M10 13.500L20 4"/>',
  copy:'<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.500v-4h-11v11h4"/>',
  redo:'<path d="M19 6v5h-5"/><path d="M18.5 11A7 7 0 1 0 19 14"/>', trash:'<path d="M5 7h14M9 7V4.500h6V7M7 7l1 12.500h8L17 7"/>',
  out:'<path d="M14 5H5v14h9M11 12h9M16.5 8.500L20 12l-3.5 3.5"/>',
  upgrade:'<path d="M12 19V6M6.5 11.500L12 6l5.5 5.5"/>', convert:'<path d="M5 9h13l-3.5-3.500M19 15H6l3.5 3.5"/>',
  new_install:'<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 8v8M8 12h8"/>',
  repair:'<path d="M14.5 6.500a4 4 0 0 1 5-1l-2.6 2.6 1.9 1.9 2.6-2.600a4 4 0 0 1-5.4 5L9.2 19.200a2 2 0 0 1-2.9-2.900L13 9.500a4 4 0 0 1 1.5-3z"/>',
  remove:'<path d="M3 16V7h10v9M13 10h4l4 3.500V16h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 16.500h5"/>',
};
function qcIcon(name, size){
  return `<svg class="qi" aria-hidden="true" width="${size||20}" height="${size||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${QC_ICONS[name]||''}</svg>`;
}
function qcFillIcons(root){
  (root||document).querySelectorAll('[data-ic]').forEach(el=>{ if(!el.firstChild) el.innerHTML = qcIcon(el.dataset.ic, el.dataset.size); });
}
document.addEventListener('DOMContentLoaded', ()=> qcFillIcons());

/* เมนูที่เห็นเฉพาะ Super Admin (เช็ค Track / ตั้งค่า) */
function qcShowAdminNav(isSuper){
  document.querySelectorAll('.nav-sa').forEach(el=> el.classList.toggle('app-hidden', !isSuper));
}

/* การ์ดรายงาน 1 ใบ — แสดงผลอย่างเดียว ปุ่มพาไปลิงก์เดิมของฟอร์ม (แก้ไข / ส่ง LINE / Track ใหม่)
   ใช้ escapeHtmlLite / trackStatusSummary / formatSentAt / loadReportEdits ของหน้านั้นๆ */
function qcPlateHtml(doc, big){
  const p = `<span class="plate${big ? ' big' : ''}">${escapeHtmlLite(doc.plate || '-')}</span>`;
  return doc.tpl === 'remove' && doc.newPlate
    ? `<span class="plate-pair">${p}<span class="plate-to">ย้ายไป</span><span class="plate${big ? ' big' : ''}">${escapeHtmlLite(doc.newPlate)}</span></span>` : p;
}
function qcTechNames(doc){ return Array.isArray(doc.onSiteTechNames) && doc.onSiteTechNames.length ? doc.onSiteTechNames.join(', ') : ''; }
function qcBadges(doc){
  const edited = doc.updatedAt && doc.createdAt && doc.updatedAt - doc.createdAt > 60000;
  return (doc.lineSentAt ? `<span class="tag ok">${qcIcon('check',15)}ส่งแล้ว</span>` : `<span class="tag wn">${qcIcon('alert',15)}ยังไม่ส่ง</span>`)
    + (edited ? `<span class="tag">แก้ไขแล้ว</span>` : '')
    + (doc.adminConfirm ? `<span class="tag ok" title="ยืนยันโดย ${escapeHtmlLite(doc.adminConfirm.by||'-')}">แอดมินยืนยัน</span>` : '');
}
function qcTimeText(doc){
  if(!doc.createdAt) return '';
  const d = new Date(doc.createdAt), pad = n=> String(n).padStart(2,'0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())} น.`;
}
function qcDetailHtml(doc, withTester){
  const id = encodeURIComponent(doc.id);
  const { trackLine, trackClass, issueLine, issueClass } = trackStatusSummary(doc);
  return `<div class="rp-lines">
      ${withTester ? `<div class="rp-by">ผู้ทดสอบ: ${escapeHtmlLite(doc.techName || '-')}</div>` : ''}
      <div class="${doc.lineSentAt ? 'ok' : 'warn'}">${doc.lineSentAt ? 'ส่งเข้า LINE แล้ว — ' + formatSentAt(doc.lineSentAt) : 'บันทึกรายงานแล้ว แต่ยังไม่ได้ส่งเข้า LINE'}</div>
      <div class="${trackClass}">${trackLine}</div>
      ${issueLine ? `<div class="${issueClass}">${issueLine}</div>` : ''}
    </div>
    <div class="hi-edits"></div>
    <div class="rp-acts">
      <a class="btn-line" href="form.html?report=${id}&autosend=1">${qcIcon('send',19)}ส่ง LINE</a>
      <a class="btn-line" href="form.html?report=${id}">${qcIcon('edit',19)}แก้ไข</a>
      <a class="btn-line" href="form.html?report=${id}&retrack=1">${qcIcon('redo',19)}Track ใหม่</a>
    </div>`;
}
// ประวัติแก้ไขอ่านจาก server ตอนเปิดดูใบนั้นเท่านั้น
function qcWireDetail(root, doc){
  loadReportEdits(doc.id, root.querySelector('.hi-edits'));
}
/* opts.onSelect(doc) คืนค่า true = หน้านั้นจัดการเอง (เช่นโชว์ในช่องขวาบนจอใหญ่) ไม่ต้องกางการ์ด */
function qcReportCard(doc, label, opts){
  opts = opts || {};
  const el = document.createElement('div');
  el.className = 'rp';
  el.dataset.id = doc.id;
  const techs = qcTechNames(doc);
  el.innerHTML = `<button type="button" class="rp-head" aria-expanded="false">
      ${qcPlateHtml(doc)}
      <span class="rp-main"><b>${escapeHtmlLite(label)}</b><span>${escapeHtmlLite(doc.customer || '-')}</span>${techs ? `<span>${escapeHtmlLite(techs)}</span>` : ''}<span class="rp-tester">ผู้ทดสอบ: ${escapeHtmlLite(doc.techName || '-')}</span></span>
      <span class="rp-side">${qcBadges(doc)}<span class="rp-time">${qcTimeText(doc)}</span></span>
    </button><div class="rp-body app-hidden"></div>`;
  const head = el.querySelector('.rp-head'), body = el.querySelector('.rp-body');
  head.addEventListener('click', ()=>{
    if(opts.onSelect && opts.onSelect(doc, el)) return;
    const show = body.classList.contains('app-hidden');
    if(show && !body.firstChild){ body.innerHTML = qcDetailHtml(doc, true); qcWireDetail(body, doc); }
    body.classList.toggle('app-hidden', !show);
    el.classList.toggle('open', show);
    head.setAttribute('aria-expanded', show ? 'true' : 'false');
  });
  return el;
}

/* บันทึกการส่ง LINE (qc_report_logs action "send" — ฟอร์มเขียนทุกครั้งที่กดส่ง) */
const QC_SEND_RESULT = { sent:'เข้า LINE แล้ว', sent_no_photo:'เข้า LINE แล้ว แต่รูปไม่ครบ', failed:'ส่งไม่สำเร็จ', cancelled:'ยกเลิกก่อนส่ง', interrupted:'ค้างกลางทาง' };
function qcSendLogText(r){
  const e = escapeHtmlLite, p = r.photos || {}, out = [];
  if(r.reason) out.push(`<div>${e(r.reason)}</div>`);
  if(r.result === 'interrupted' || r.result === 'failed') out.push(`<div>หยุดที่ขั้น: ${e(r.step || '-')}</div>`);
  if(p.total) out.push(`<div>รูปขึ้น Drive ${p.uploaded || 0}/${p.total}${(p.errors || []).length ? ' · ' + e([...new Set(p.errors)].join(' · ')) : ''}${p.notReady ? ` · รูปเปิดช้า ${p.notReady} รูป` : ''}</div>`);
  else out.push('<div>ไม่มีรูป</div>');
  (r.groups || []).forEach(g=> out.push(`<div>${e(g.group)}: ${g.ok ? 'ถึงแล้ว' : 'ไม่ถึง'}${g.note ? ' · ' + e(g.note) : ''}</div>`));
  out.push(`<div class="ed-t">${e(r.device || '')} · v${e(r.version || '')} · ใช้เวลา ${Math.round((r.tookMs || 0) / 1000)} วิ${r.edited ? ' · แก้ข้อความเอง' : ''}</div>`);
  return out.join('');
}
function qcSendLogsHtml(all, fmt){
  const logs = all.filter(r=> r.action === 'send').sort((a,b)=> (b.at||0) - (a.at||0));
  if(!logs.length) return '';
  return `<div class="ed-h">บันทึกการส่ง LINE</div>` + logs.slice(0, 10).map(r=>
    `<div class="send-log ${/^sent/.test(r.result) ? (r.result === 'sent' ? 'ok' : 'warn') : 'bad'}"><b>${escapeHtmlLite(QC_SEND_RESULT[r.result] || r.result)}</b> <span class="ed-t">· ${fmt(r.at)} · ${escapeHtmlLite(r.actorName || '-')}</span>${qcSendLogText(r)}</div>`).join('');
}
