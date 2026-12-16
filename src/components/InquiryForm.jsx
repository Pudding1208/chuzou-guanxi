import { useState } from 'react'
import { Peep } from './editorial.jsx'

/**
 * 示意表單：送出後只顯示「已收到」，不會真的寄出。
 * fields: [{ id, label, type, options, required, wide, placeholder }]
 */
export default function InquiryForm({ title, fields, submitLabel = '送出', doneText, peep = 'ld-73' }) {
  const [done, setDone] = useState(false)
  if (done) {
    return (
      <div className="inquiry-done" role="status">
        <Peep name={peep} />
        <div>
          <p className="inquiry-done-title">已收到，謝謝你。</p>
          <p>{doneText}</p>
          <p className="muted">示意畫面：資料不會真的送出或儲存。</p>
          <button type="button" className="more-link" onClick={() => setDone(false)}>fill again</button>
        </div>
      </div>
    )
  }
  return (
    <form className="inquiry" onSubmit={(e) => { e.preventDefault(); setDone(true) }}>
      {title && <h2 className="inquiry-title">{title}</h2>}
      <div className="form-grid">
        {fields.map((f) => (
          <div key={f.id} className={`field ${f.wide ? 'field-wide' : ''}`}>
            <label htmlFor={f.id}>{f.label}{f.required && <span className="req"> *</span>}</label>
            {f.type === 'select' ? (
              <select id={f.id} className="input" required={f.required} defaultValue="">
                <option value="" disabled>請選擇</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea id={f.id} className="input" rows={4} required={f.required} placeholder={f.placeholder} />
            ) : (
              <input id={f.id} className="input" type={f.type || 'text'} required={f.required} placeholder={f.placeholder} min={f.min} />
            )}
          </div>
        ))}
      </div>
      <button type="submit" className="btn btn-primary">{submitLabel}</button>
      <p className="muted">示意表單，不會真的送出。</p>
    </form>
  )
}
