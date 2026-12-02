/* Generated from choufli_reo_production_1.html. Static markup only. */
import type React from 'react'
import GuideRoot from "../features/guide/GuideRoot"
import Procedure from "../features/guide/Procedure"
export default function ReoMarkup({ sub }: { sub: string }) {
  return (<>

 <div className="subs" data-for="reo"><button data-p="guide" aria-pressed={sub === "guide"}>Guide A à Z</button><button data-p="proc" aria-pressed={sub === "proc"}>Procédure</button><button data-p="info" aria-pressed={sub === "info"}>Infos</button></div>
 <div className="sp" data-g="reo" id="reo-guide" hidden={sub !== "guide"}><GuideRoot /></div>
 <div className="sp" data-g="reo" id="reo-proc" hidden={sub !== "proc"}>
  <div id="unis" hidden></div>
  <Procedure />
 </div>
 <div className="sp" data-g="reo" id="reo-pc" hidden={sub !== "pc"}>
  <div className="grid g2">
   <form id="fPour"><label htmlFor="iPour">نقطة pour (filière متاعي الحالية)</label><div className="row"><input id="iPour" maxLength={120} /><button className="btn sm">زيد</button></div><ul id="lPour"></ul></form>
   <form id="fContre"><label htmlFor="iContre">نقطة contre</label><div className="row"><input id="iContre" maxLength={120} /><button className="btn sm">زيد</button></div><ul id="lContre"></ul></form>
  </div>
  <div className="card"><div className="big" id="pct">–</div><div className="bar"><i id="pbar" style={{"width":"0"} as React.CSSProperties}></i></div><p id="conseil">زيد pour وcontre متاعك، وإحنا نعملو الحساب.</p>
   <div data-meme="pc"></div><p id="citation" className="quote"></p></div>
 </div>
<div className="sp" data-g="reo" id="reo-info" hidden={sub !== "info"}>
  <h2 dir="auto">قبل ما تترشّح، لازم تعرف !</h2>
  <div className="inf">
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 22h18M6 18v-7m4 7v-7m4 7v-7m4 7v-7M12 2 3 7h18z" /></svg></span><div><h3 dir="auto">كل جامعة عندها بلاغها</h3><p dir="auto">شروط الترشّح والاختصاصات المفتوحة والروزنامة تنجم تختلف من جامعة لأخرى.</p></div></div>
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m16 11 2 2 4-4" /></svg></span><div><h3 dir="auto">شروط المشاركة</h3><p dir="auto">شكون ينجم يشارك؟ وشنوّة الشروط المتعلقة بBac، السنة الجامعية والوضعية الدراسية؟ يلزم التثبّت من بلاغ الدورة.</p></div></div>
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg></span><div><h3 dir="auto">عدد المقاعد وطريقة الاختيار</h3><p dir="auto">كل اختصاص عندو طاقة استيعاب محدّدة، والقبول يكون حسب شروط الترتيب والانتقاء المذكورة في البلاغ.</p></div></div>
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4" /></svg></span><div><h3 dir="auto">الاختبارات تختلف حسب الاختصاص</h3><p dir="auto">المواد، الضوارب، المدّة وطبيعة الاختبارات تتبدّل حسب الاختصاص والمؤسسة.</p></div></div>
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg></span><div><h3 dir="auto">الآجال مهمّة</h3><p dir="auto">آجال التسجيل، إيداع الملفات واجتياز الاختبارات لازم تتبعها حسب الروزنامة الرسمية.</p></div></div>
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="m9 11 3 3L22 4" /></svg></span><div><h3 dir="auto">القبول موش نهاية الإجراءات</h3><p dir="auto">بعد إعلان النتائج، يلزم تتثبّت من إجراءات وآجال الترسيم النهائي.</p></div></div>
   <div className="card"><span className="ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg></span><div><h3 dir="auto">البلاغ الرسمي هو المرجع</h3><p dir="auto">ما تعتمدش على معلومات قديمة أو منشورات متداولة. ارجع ديما للمصدر الرسمي.</p></div></div>
  </div>
  <div className="card hl"><p dir="auto"><b>المعلومات الخاصة بدورة 2026 هي للرجوع إليها فقط، أمّا شروط وتفاصيل دورة 2027 تتأكد وقت صدور البلاغات الرسمية.</b></p></div>
 </div>

  </>)
}
