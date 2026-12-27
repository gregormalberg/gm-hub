import { useState } from 'react'
import { auth } from './auth.js'

const pic = n => `./avatars/${n}.png`

export default function Login({ user, onChange }) {
  const [open, setOpen] = useState(false)
  const [avatar, setAvatar] = useState(1)
  const [error, setError] = useState('')

  const send = async body => {
    setError('')
    try {
      onChange(await auth(body))
      setOpen(false)
    } catch (e) { setError(e.message) }
  }

  const submit = e => {
    e.preventDefault()
    const action = e.nativeEvent.submitter.value
    send({ ...Object.fromEntries(new FormData(e.target)), action, avatar })
  }

  return (
    <div className="login">
      <div className="badge">
        <img src={pic(user ? user.avatar : 1)} alt="" />
        <div>
          <p>welcome, {user ? user.name : 'user'}</p>
          <button onClick={() => user ? send({ action: 'logout' }) : setOpen(!open)}>
            {user ? 'log out' : 'log in'}
          </button>
        </div>
      </div>
      {open && !user && (
        <form onSubmit={submit}>
          <input name="name" placeholder="username" aria-label="username" required />
          <input name="password" type="password" placeholder="password" aria-label="password" required />
          <input name="invite" placeholder="invite code (new users)" aria-label="invite code" />
          {[1, 2, 3, 4, 5].map(n => (
            <button type="button" key={n} aria-pressed={n === avatar} onClick={() => setAvatar(n)}>
              <img src={pic(n)} alt={`picture ${n}`} />
            </button>
          ))}
          <button value="login">log in</button>
          <button value="register">register</button>
          <p role="alert">{error}</p>
        </form>
      )}
    </div>
  )
}