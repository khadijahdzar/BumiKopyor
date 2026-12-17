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
      else {
        googleIdentityScriptPromise = null
        reject(new Error('Google Identity Services gagal dimuat.'))
      }
    }
    script.onerror = () => {
      googleIdentityScriptPromise = null
      reject(new Error('Google Identity Services gagal dimuat.'))
    }
    document.head.appendChild(script)
  })

  return googleIdentityScriptPromise
}

export default function GoogleAuthButton({ label, onGoogleAuth }) {
  const [status, setStatus] = useState('loading')
  const buttonRef = useRef(null)
  const authHandlerRef = useRef(onGoogleAuth)

  useEffect(() => {
    authHandlerRef.current = onGoogleAuth
  }, [onGoogleAuth])

  useEffect(() => {
    let active = true
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (typeof authHandlerRef.current !== 'function' || !clientId) {
      setStatus('error')
      return () => {
        active = false
      }
    }

    loadGoogleIdentityScript()
      .then(() => {
        if (!active || !buttonRef.current) return

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response.credential) {
              if (active) setStatus('error')
              return
            }

            if (active) setStatus('loading')
            try {
              const result = await authHandlerRef.current(response.credential)
              if (active) setStatus(result === true ? 'success' : 'error')
            } catch {
              if (active) setStatus('error')
            }
          },
        })
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: 'outline',
          size: 'large',
          text: label.toLowerCase().includes('daftar') ? 'signup_with' : 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: Math.floor(buttonRef.current.getBoundingClientRect().width),
          locale: 'id',
        })
        setStatus('idle')
      })
      .catch(() => {
        if (active) setStatus('error')
      })

    return () => {
      active = false
    }
  }, [label])

  const message = {
    loading: 'Menghubungkan ke Google...',
    error: import.meta.env.VITE_GOOGLE_CLIENT_ID
      ? 'Layanan Google belum dapat dimuat. Periksa koneksi lalu coba lagi.'
      : 'Login Google belum dikonfigurasi. Isi VITE_GOOGLE_CLIENT_ID.',
    success: 'Autentikasi Google berhasil.',
  }[status]

  return (
    <div>
      <div
        ref={buttonRef}
        className="min-h-12 w-full overflow-hidden rounded-xl"
        aria-label={label}
      />
      {status === 'loading' && (
        <p role="status" className="mt-2 text-center text-xs text-gray-500">
          Menghubungkan ke Google...
        </p>
      )}
      {message && status !== 'loading' && (
        <p
          role={status === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-center text-xs ${
            status === 'error' ? 'text-red-700' : 'text-green-700'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  )
}
