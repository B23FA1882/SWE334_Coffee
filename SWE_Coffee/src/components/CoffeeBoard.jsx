import { useEffect, useState } from 'react'
import { CheckCircle, Coffee, Heart, Users } from 'lucide-react'
import QPaySandbox from './QPaySandbox'
import BuyMeCoffee from './ui/buyme-acoffee'
import { amounts, appendLocal, appendShared, loadShared, price, readBoard, shared, storageKey } from '../board'

export default function CoffeeBoard() {
  const [cups, setCups] = useState(1)
  const [supporters, setSupporters] = useState([])
  const [thanks, setThanks] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  const [hasBoard, setHasBoard] = useState(false)
  const [usingShared, setUsingShared] = useState(shared)
  const total = supporters.reduce((sum, entry) => sum + entry.cups, 0)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = usingShared ? await loadShared() : readBoard(localStorage)
        if (active) {
          setSupporters(data)
          setHasBoard(true)
        }
      } catch {
        if (!active) return
        if (usingShared) {
          // Switch only before accepting input. Never sync private entries to the public board.
          setUsingShared(false)
          return
        }
        setHasBoard(false)
        setError('Самбарыг уншиж чадсангүй. Хадгалалтын тохиргоогоо шалгаад хуудсаа дахин ачаална уу.')
      }
      if (active) setBusy(false)
    }
    load()
    function onStorage(event) {
      if (event.key === storageKey || event.key === null) load()
    }
    if (!usingShared) window.addEventListener('storage', onStorage)
    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
    }
  }, [usingShared])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.donor.value.trim()
    const message = form.elements.message.value.trim()
    if (busy || !hasBoard) return
    setThanks('')
    setError('')
    if (!name) {
      setError('Нэрээ оруулна уу.')
      form.elements.donor.focus()
      return
    }
    setBusy(true)
    const entry = { name, message, cups }
    try {
      if (usingShared) {
        await appendShared(entry)
        setSupporters(previous => [entry, ...previous])
      } else {
        setSupporters(appendLocal(localStorage, entry))
      }
      setThanks(name + ', ' + cups + ' кофе бэлэглэсэнд баярлалаа!')
      form.reset()
      setCups(1)
    } catch {
      setError('Хадгалж чадсангүй. Тохиргоогоо шалгаад дахин оролдоно уу.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="coffee" className="wrap block" aria-labelledby="coffee-title">
      <h2 id="coffee-title"><Coffee/>Кофе авж өгөх</h2>
      <div className="coffee-grid">
        <BuyMeCoffee/>
        <form onSubmit={submit} className="donate-form">
          <fieldset disabled={busy || !hasBoard}>
            <legend>Кофены тоо</legend>
            <div className="amounts">
              {amounts.map(n => <button key={n} type="button" aria-pressed={cups === n}
                onClick={() => { setCups(n); setThanks('') }}>
                {n} кофе <small>{price(n)}</small>
              </button>)}
            </div>
            <label htmlFor="donor">Нэр</label>
            <input id="donor" name="donor" placeholder="Таны нэр" autoComplete="name"
              required maxLength={50} onChange={() => { setError(''); setThanks('') }}/>
            <label htmlFor="message">Мессеж <span>(заавал биш)</span></label>
            <textarea name="message" id="message" rows={3} maxLength={280} placeholder="Урам өгөх үг бичээрэй…"/>
            <button type="submit" className="btn primary">
              <Heart size={19}/> Хандивлах · {price(cups)}
            </button>
          </fieldset>
          <p className="hint" aria-live="polite">
            Бодит төлбөр авахгүй.{' '}
            {shared && !usingShared && 'Хамтын самбарт холбогдож чадсангүй. '}
            {usingShared ? 'Нэр, мессеж бүх зочинд харагдана.' : 'Мэдээлэл зөвхөн энэ хөтөч дээр хадгалагдана.'}
          </p>
          <p role="status" className="thanks">{thanks && <><CheckCircle size={19}/>{thanks}</>}</p>
          {error && <p role="alert">{error}</p>}
          {import.meta.env.QPAY_SANDBOX_ENABLED && <QPaySandbox key={cups} cups={cups}/>}
        </form>
      </div>
      <div className="board panel">
        <div className="board-heading">
          <h3><Users size={22}/> Дэмжигчдийн самбар</h3>
          {hasBoard && <strong><Coffee size={19}/> {total} кофе · {price(total)}</strong>}
        </div>
        {!hasBoard ? <p>{busy ? 'Уншиж байна…' : 'Самбар түр боломжгүй байна.'}</p> :
          supporters.length === 0 ? <p>Хамгийн анхны дэмжигч болоорой!</p> :
          <ul>
            {supporters.map((entry, i) =>
              <li key={entry.id ?? supporters.length - i}>
                <div><b>{entry.name}</b>{entry.message && <p>{entry.message}</p>}</div>
                <span>{entry.cups} кофе</span>
              </li>)}
          </ul>}
      </div>
    </section>
  )
}
