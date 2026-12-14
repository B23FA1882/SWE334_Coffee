import { useRef, useState } from 'react'
import { QrCode, X } from 'lucide-react'
import { price } from '../board'

export default function QPaySandbox({ cups }) {
  const dialog = useRef(null)
  const [invoice, setInvoice] = useState(null)
  const [status, setStatus] = useState('idle')
  const busy = status === 'loading'

  async function request() {
    if (busy) return
    setStatus('loading')
    try {
      const response = await fetch('/api/qpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoice ? { action: 'check', ticket: invoice.ticket } : { action: 'invoice', cups }),
      })
      if (response.status === 400 && invoice) {
        setInvoice(null)
        setStatus('expired')
        return
      }
      if (!response.ok) throw Error('QPay unavailable')
      const data = await response.json()
      if (invoice) {
        setStatus(data.paid ? 'paid' : 'pending')
      } else {
        setInvoice(data)
        setStatus('ready')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <button type="button" className="btn secondary sandbox-open" onClick={() => dialog.current.showModal()}>
        <QrCode size={18}/> QPay турших
      </button>
      <dialog className="sandbox-dialog panel" ref={dialog} aria-labelledby="sandbox-title">
        <button type="button" className="icon-btn" aria-label="Хаах" onClick={() => dialog.current.close()}><X size={20}/></button>
        <h3 id="sandbox-title">QPay · Туршилт</h3>
        <p>{cups} кофе · {price(cups)}</p>
        <p>Зөвхөн QPay Sandbox-д туршина. Бодит мөнгө шилжихгүй, самбарт бүртгэхгүй.</p>
        {invoice && status !== 'paid' &&
          <img width="220" height="220" alt="QPay туршилтын QR код" src={'data:image/png;base64,' + invoice.qr}/>}
        <p role="status">
          {status === 'pending' && 'Туршилтын төлбөр хүлээгдэж байна.'}
          {status === 'paid' && 'Туршилтын төлбөр баталгаажлаа.'}
          {status === 'expired' && 'Нэхэмжлэхийн хугацаа дууслаа. Дахин үүсгэнэ үү.'}
          {status === 'error' && 'QPay Sandbox-д холбогдож чадсангүй. Дахин оролдоно уу.'}
        </p>
        {status !== 'paid' && <button type="button" className="btn primary" disabled={busy} onClick={request}>
          {busy ? 'Түр хүлээнэ үү…' : invoice ? 'Төлөв шалгах' : 'Туршилтын QR үүсгэх'}
        </button>}
      </dialog>
    </>
  )
}
