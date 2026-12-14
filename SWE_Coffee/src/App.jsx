import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowUpRight, Bug, Check, ChevronDown, ChevronUp, Coffee, Copy,
  Flag, LayoutGrid, List, Menu, Moon, Route, Sun, X,
} from 'lucide-react'
import { SiGithub, SiHtml5, SiJavascript, SiReact } from 'react-icons/si'
import { author, debugging, goals, lessons, navigation, repository } from './content'
import CoffeeBoard from './components/CoffeeBoard'

const Footer = lazy(() => import('./components/Footer'))

function Header({ theme, onThemeChange }) {
  const light = theme === 'light'
  const themeLabel = light ? 'Бараан горимд шилжих' : 'Гэрэлтэй горимд шилжих'
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('#home')
  const menuButton = useRef(null)

  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section')]
    function update() {
      const visible = sections.filter(section => section.getBoundingClientRect().top <= 145)
      setCurrent('#' + (visible.at(-1)?.id || 'home'))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false)
        menuButton.current.focus()
      }
    }}>
      <div className="wrap header-row">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <img src="/mark.svg" width="38" height="38" alt="" />
          SWE334<span>.</span>
        </a>
        <nav id="navigation" aria-label="Үндсэн цэс" className={open ? 'open' : ''}>
          {navigation.map(({ label, href }) => (
            <a key={href} href={href} aria-current={current === href ? 'location' : undefined}
              onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="theme-toggle icon-btn" aria-label={themeLabel}
            title={themeLabel} onClick={() => onThemeChange(light ? 'dark' : 'light')}>
            {light ? <Moon size={19}/> : <Sun size={20}/>}
          </button>
          <a className="btn primary donate-link" href="#coffee" onClick={() => setOpen(false)}>
            <Coffee size={19} /> Кофе өгөх
          </a>
        </div>
        <button type="button" className="menu icon-btn" aria-label={open ? 'Цэс хаах' : 'Цэс нээх'}
          ref={menuButton} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

function Artwork() {
  return (
    <div className="artwork">
      <svg className="orbits" viewBox="0 0 560 500" fill="none" aria-hidden="true">
        <g stroke="#ffdc72" transform="rotate(-21 280 254)">
          <ellipse cx="280" cy="254" rx="266" ry="111" strokeOpacity=".34" strokeDasharray="5 7"/>
          <ellipse cx="280" cy="254" rx="293" ry="135" strokeOpacity=".14"/>
        </g>
        <path d="M70 316q3 17 16 18-13 2-16 18-3-16-16-18 13-1 16-18M401 56q2 13 12 14-10 2-12 14-2-12-12-14 10-1 12-14M474 365q2 13 12 14-10 2-12 14-2-12-12-14 10-1 12-14" fill="var(--gold)"/>
        <g stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
          <path d="M75 162v10m-5-5h10m280 264v12m-6-6h12M519 216v9m-4.5-4.5h9" />
        </g>
        <g fill="var(--gold)">
          <circle cx="71" cy="248" r="3"/><circle cx="442" cy="304" r="4"/>
          <circle cx="200" cy="53" r="3"/><circle cx="108" cy="408" r="2"/>
        </g>
      </svg>
      <img className="hero-cup" width="1040" height="1040" fetchPriority="high" src="/cup.webp" alt="Кодын тэмдэгтэй шар кофены аяга" />
      <img className="bean bean-a" src="/bean0.webp" alt="" />
      <img className="bean bean-b" src="/bean1.webp" alt="" />
      <img className="bean bean-c" src="/bean2.webp" alt="" />
      <span className="tile tile-js" aria-hidden="true"><SiJavascript /></span>
      <span className="tile tile-react" aria-hidden="true"><SiReact /></span>
      <span className="tile tile-html" aria-hidden="true"><SiHtml5 /></span>
    </div>
  )
}

function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title">
      <div className="wrap hero">
        <div className="intro">
          <p className="greeting"><span aria-hidden="true">👋</span> Сайн уу, би <strong>{author}</strong></p>
          <h1 id="hero-title">Миний кодын<br/>
            <span>аялал.
              <svg viewBox="0 0 255 23" fill="none" aria-hidden="true">
                <path d="M4 17Q102 -6 249 12Q140 3 63 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </h1>
          <p className="lead">SWE334 — Интернэт програмчлалын хичээлээр би анхны HTML тагаас эхлээд өөрийн вебийг бүтээж, интернэтэд байршуулах хүртэл сурлаа.</p>
          <div className="hero-actions">
            <a className="btn primary" href="#journey">Үзэх <ArrowDown size={19}/></a>
            <a className="btn secondary" href={repository} target="_blank" rel="noreferrer">
              <SiGithub size={20} aria-hidden="true"/> GitHub <ArrowUpRight size={17}/>
            </a>
          </div>
        </div>
        <Artwork />
      </div>
    </section>
  )
}

function Lesson({ lesson, index }) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const { title, icon: Icon, color, note, code } = lesson
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return (
    <article className="lesson panel" style={{ '--accent': color }}>
      <div className="lesson-top">
        <span className="tech-icon"><Icon size={26} aria-hidden="true" /></span>
        <span className="step">ШАТ {String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="lesson-copy">
        <h3>{title}</h3>
        <p>{note}</p>
      </div>
      <div className="snippet">
        <pre><code>{code}</code></pre>
        <button type="button" className="copy icon-btn" title={copied ? 'Хууллаа' : 'Код хуулах'}
          onClick={copy} aria-label={title + (copied ? ' — Хууллаа' : ' — Код хуулах')}>
          {copied ? <Check size={16}/> : <Copy size={15}/>}
        </button>
        {failed && <small role="alert">Кодыг сонгоод гараар хуулна уу.</small>}
      </div>
    </article>
  )
}

function Journey() {
  const [list, setList] = useState(false)
  const [all, setAll] = useState(false)
  const initial = 6
  return (
    <section className="wrap block" id="journey" aria-labelledby="journey-title">
      <div className="section-heading">
        <h2 id="journey-title"><Route/>Миний аялал</h2>
        <div className="switch" role="group" aria-label="Харагдац">
          <button className="icon-btn" aria-label="Картаар харах" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={19}/></button>
          <button className="icon-btn" aria-label="Жагсаалтаар харах" aria-pressed={list} onClick={() => setList(true)}><List size={21}/></button>
        </div>
      </div>
      <div id="lessons" className={list ? 'lessons list' : 'lessons'}>
        {lessons.slice(0, all ? lessons.length : initial).map((lesson, index) =>
          <Lesson key={lesson.title} lesson={lesson} index={index}/>)}
      </div>
      <button type="button" className="btn secondary more" aria-controls="lessons" aria-expanded={all}
        onClick={() => {
          if (all) document.getElementById('journey').scrollIntoView()
          setAll(!all)
        }}>
        {all ? <>Хураах <ChevronUp size={18}/></> : <>Бүх {lessons.length} шатыг үзэх <ChevronDown size={18}/></>}
      </button>
    </section>
  )
}

function Reflections() {
  return (
    <>
      <section id="debug" className="wrap block" aria-labelledby="debug-title">
        <h2 id="debug-title"><Bug/>Алдааны түүх</h2>
        <div className="debug-grid">
          <div className="terminal panel">
            <div className="terminal-head"><i/><i/><i/> JSX · Жишээ</div>
            <pre><code><b>Cup.tsx</b>{'\n'}{'const Cup = () => <span>Кофе</span>'}{'\n\n'}<em>TS17004: Cannot use JSX unless the '--jsx' flag is provided.</em>{'\n\n'}<b>tsconfig.json</b>{'\n'}{'"compilerOptions": {\n  "jsx": "react-jsx"\n}'}{'\n\n'}<strong>✓ npx tsc --noEmit</strong></code></pre>
          </div>
          <ol className="steps">
            {debugging.map(([title, note]) => <li key={title}><h3>{title}</h3><p>{note}</p></li>)}
          </ol>
        </div>
      </section>
      <section id="next" className="wrap block" aria-labelledby="next-title">
        <h2 id="next-title"><Flag/>Дараагийн алхам</h2>
        <div className="goals">
          {goals.map(([title, note], i) => <article key={title} className="panel">
            <span className="step">0{i + 1} / 03</span><h3>{title}</h3><p>{note}</p>
          </article>)}
        </div>
      </section>
    </>
  )
}

export default function App() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).backgroundColor
  }, [theme])

  function changeTheme(next) {
    setTheme(next)
    try {
      localStorage.setItem('swe334:theme', next)
    } catch { /* Keep the selection for this session when storage is unavailable. */ }
  }

  return (
    <>
      <a href="#home" className="skip">Үндсэн хэсэг рүү очих</a>
      <Header theme={theme} onThemeChange={changeTheme}/>
      <main>
        <Hero/>
        <Journey/>
        <Reflections/>
        <CoffeeBoard/>
      </main>
      <Suspense fallback={<footer className="wrap"><a href="#home">SWE334</a></footer>}>
        <Footer theme={theme}/>
      </Suspense>
    </>
  )
}
