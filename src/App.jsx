import { useEffect, useState } from 'react'
import { themes } from './data.js'
import { text } from './i18n.js'
import { auth } from './auth.js'
import Login from './Login.jsx'
import Controls from './Controls.jsx'
import Dither from './Dither.jsx'

const read = () => {
  const name = window.location.hash.replace('#/', '').replace('#', '')
  return name === 'home' ? '' : name
}

export default function App() {
  const [page, setPage] = useState(read)
  const [user, setUser] = useState(null)
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('gm-lang') === 'et' ? 'et' : 'en' } catch { return 'en' }
  })
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('gm-dark') === '1' } catch { return false }
  })
  const t = text[lang]

  useEffect(() => {
    auth().then(setUser).catch(() => {})
  }, [])

  useEffect(() => {
    const onChange = () => setPage(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const known = Object.hasOwn(t.pages, page)
const current = known ? page : ''
const theme = themes[known ? page : 'home']

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dataset.mode = dark ? 'dark' : 'light'
root.style.setProperty('--bg', dark ? `color-mix(in srgb, ${theme.bg} 45%, black)` : theme.bg)
root.style.setProperty('--grid', theme.grid)
    root.style.setProperty('--grid-opacity', theme.opacity)
    try {
      localStorage.setItem('gm-lang', lang)
      localStorage.setItem('gm-dark', dark ? '1' : '0')
    } catch {}
  }, [theme, lang, dark])

  return (
    <>
    
      <Login t={t} user={user} onChange={setUser} />
      <Controls t={t} lang={lang} setLang={setLang} dark={dark} setDark={setDark} />
      <Dither cell={8} mode="dither" level={0.5} />
      <div className="grid" aria-hidden="true" />
      <div className="spinner" aria-hidden="true">gm</div>
      <main className={known ? 'window' : 'window home'}>
        <header><h1 href="#/">gregor malberg</h1></header>
        <div className="page" key={page}>
  {known ? (
    <section>
      <h3>{t.pages[page][0]}</h3>
      <p>{t.pages[page][1]}</p>
    </section>
  ) : (
    <section>
      <h2>{t.updates}</h2>
      <ul>{t.news.map(item => <li key={item}>{item}</li>)}</ul>
    </section>
  )}
</div>
        <nav>
          {Object.keys(t.pages).map(name => (
            <a key={name} href={`#/${name}`} aria-current={name === page ? 'page' : undefined}>
              [ {t.pages[name][0]} ]
            </a>
          ))}
        </nav>
        <footer>gm hub, version 0.1</footer>
      </main>
    </>
  )
}