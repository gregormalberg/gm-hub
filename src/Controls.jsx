export default function Controls({ t, lang, setLang, dark, setDark }) {
  return (
    <div className="controls badge">
      <button onClick={() => setLang(lang === 'en' ? 'et' : 'en')}>
        {lang === 'en' ? 'EE' : 'EN'}
      </button>
      <button onClick={() => setDark(!dark)}>{dark ? t.light : t.dark}</button>
    </div>
  )
}
