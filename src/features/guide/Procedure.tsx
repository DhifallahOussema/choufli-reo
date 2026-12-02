import { useContent } from '../content/ContentProvider'

/** 2027 timeline. Dates and statuses are edited in Supabase (procedure_steps), no redeploy needed. */
export default function Procedure() {
  const { steps, texts } = useContent()
  const done = steps.filter((s) => s.status === 'confirmed').length
  const pct = steps.length ? Math.round((done / steps.length) * 100) : 0
  return (
    <>
      <h2 dir="ltr">{texts.procedure_title}</h2>
      <p dir="ltr"><b>{texts.procedure_subtitle}</b></p>
      <div className="tlprog" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label="Étapes confirmées officiellement">
        <div className="tlbar"><i style={{ width: pct + '%' }}></i></div>
        <p className="cap" dir="ltr">{done} / {steps.length} étapes confirmées officiellement</p>
      </div>
      <ol className="tlx">
        {steps.map((s) => (
          <li key={s.step_no} className={s.status === 'confirmed' ? 'ok' : undefined}>
            <span className="n" aria-hidden="true">{String(s.step_no).padStart(2, '0')}</span>
            <div className="card">
              <h3 dir="ltr"><span className="sr">Étape {String(s.step_no).padStart(2, '0')} — </span>{s.title}</h3>
              <p className="d" dir="ltr">📅 {s.date_label}</p>
              <p dir="auto">{s.description}</p>
              <span className="st" dir="ltr">{s.status === 'confirmed' ? '✅' : '⏳'} {s.status_label}</span>
            </div>
          </li>
        ))}
      </ol>
      <div className="card hl">
        <h3 dir="ltr">⚠️ À retenir</h3>
        <p dir="ltr">{texts.procedure_callout_1}</p>
        <p dir="ltr">{texts.procedure_callout_2}</p>
      </div>
    </>
  )
}
