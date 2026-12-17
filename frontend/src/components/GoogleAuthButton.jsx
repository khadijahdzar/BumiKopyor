import { useEffect, useRef, useState } from 'react'

let googleIdentityScriptPromise

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (googleIdentityScriptPromise) return googleIdentityScriptPromise

  googleIdentityScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.google?.accounts?.id) resolve()
      else reject(new Error('Google Identity Services gagal dimuat.'))
    }
    script.onerror = () => {
      googleIdentityScriptPromise = null
      reject(new Error('Google Identity Services gagal dimuat.'))
    }
    document.head.appendChild(script)
  })

  return googleIdentityScriptPromise
}

function requestGoogleCredential(clientId) {
  return loadGoogleIdentityScript().then(
    () =>
      new Promise((resolve, reject) => {
        let completed = false
        const finish = (callback, value) => {
          if (completed) return
          completed = true
          callback(value)
        }

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response.credential) finish(resolve, response.credential)
            else finish(reject, new Error('Google tidak mengembalikan kredensial.'))
          },
        })
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment() || notification.isDismissedMoment()) {
            const error = new Error('Proses login Google dibatalkan.')
            error.name = 'AbortError'
            finish(reject, error)
          }
        })
      }),
  )
}

export default function GoogleAuthButton({ label, onGoogleAuth }) {
  const [status, setStatus] = useState('idle')
  const timerRef = useRef(null)
  const requestRef = useRef(0)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleClick = () => {
    const requestId = ++requestRef.current
    window.clearTimeout(timerRef.current)
    setStatus('loading')

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (typeof onGoogleAuth !== 'function' || !clientId) {
      timerRef.current = window.setTimeout(() => {
        if (requestRef.current === requestId) setStatus('error')
      }, 700)
      return
    }

    requestGoogleCredential(clientId)
      .then((credential) => {
        if (requestRef.current !== requestId) return false
        return onGoogleAuth(credential)
      })
      .then((result) => {
        if (requestRef.current !== requestId) return
        if (result === 'cancelled') setStatus('cancelled')
        else if (result === true) setStatus('success')
        else setStatus('error')
      })
      .catch((error) => {
        if (requestRef.current === requestId) {
          setStatus(error.name === 'AbortError' ? 'cancelled' : 'error')
        }
      })
  }

  const cancel = () => {
    requestRef.current += 1
    window.clearTimeout(timerRef.current)
    setStatus('cancelled')
  }

  const message = {
    loading: 'Menghubungkan ke Google...',
    error: 'Login dengan Google belum dapat dilakukan. Silakan coba kembali.',
    cancelled: 'Proses login dibatalkan.',
    success: 'Autentikasi Google berhasil.',
  }[status]

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === 'loading'}
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 transition hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452B] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
      >
        <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 38.05 46.98 31.91 46.98 24.55Z" />
          <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 5)" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -5)" />
        </svg>
        {status === 'loading' ? 'Menghubungkan...' : label}
      </button>
      {status === 'loading' && (
        <button type="button" onClick={cancel} className="mt-2 w-full text-center text-xs font-medium text-gray-500 underline-offset-2 hover:text-[#14452B] hover:underline">
          Batalkan
        </button>
      )}
      {message && (
        <p
          role={status === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-center text-xs ${
            status === 'error' ? 'text-red-700' : status === 'success' ? 'text-green-700' : 'text-gray-500'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  )
}
