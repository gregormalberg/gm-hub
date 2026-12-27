const FAKE = true // set to false once the database works

const KEY = 'gm-user'
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}

export async function auth(body) {
  if (!FAKE) {
    const res = await fetch('./api/auth.php', body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({ error: 'server error' }))
    if (!res.ok || data.error) throw new Error(data.error || 'server error')
    return data.user
  }

  if (!body) return load()
  const user = body.action === 'logout' ? null : { name: body.name, avatar: body.avatar }
  try { localStorage.setItem(KEY, JSON.stringify(user)) } catch {}
  return user
}