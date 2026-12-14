// frontend/src/components/GoogleAuthButton.jsx
import { useCallback, useEffect, useRef, useState } from 'react'

export default function GoogleAuthButton({ label, onGoogleAuth }) {
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const buttonRef = useRef(null)
  const timerRef = useRef(null)
  const requestRef = useRef(0)

  const handleClick = useCallback(async (response) => {
    const requestId = ++requestRef.current

    window.clearTimeout(timerRef.current)

    if (!response?.credential) {
      setErrorMessage('Google tidak memberikan ID Token.')
      setStatus('error')
      return
    }

    if (typeof onGoogleAuth !== 'function') {
      setErrorMessage('Fungsi autentikasi belum tersedia.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setErrorMessage('')

    try {
      const result = await onGoogleAuth(response.credential)

      if (requestRef.current !== requestId) return

      if (result === true) {
        setStatus('success')
      } else {
        setErrorMessage('Login Google gagal. Silakan coba kembali.')
        setStatus('error')
      }
    } catch (error) {
      if (requestRef.current !== requestId) return

      setErrorMessage(
        error.message || 'Login Google gagal. Silakan coba kembali.'
      )

      setStatus('error')
    }
  }, [onGoogleAuth])

  useEffect(() => {
    let isActive = true
    let script = null

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

    if (!clientId) {
      setErrorMessage('Google Client ID belum dikonfigurasi.')
      setStatus('error')

      return () => {
        isActive = false
        window.clearTimeout(timerRef.current)
      }
    }

    const initializeGoogle = () => {
      if (!isActive || !buttonRef.current) return

      if (!window.google?.accounts?.id) {
        setErrorMessage('Layanan Google gagal dimuat.')
        setStatus('error')
        return
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleClick,
        auto_select: false,
        cancel_on_tap_outside: true,
      })

      buttonRef.current.innerHTML = ''

      const width = Math.min(
        400,
        Math.max(200, buttonRef.current.clientWidth)
      )

      window.google.accounts.id.renderButton(
        buttonRef.current,
        {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: label?.toLowerCase().includes('daftar')
            ? 'signup_with'
            : 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width,
        }
      )

      setStatus('idle')
      setErrorMessage('')
    }

    const handleScriptError = () => {
      if (!isActive) return

      setErrorMessage('Tidak dapat memuat layanan Google.')
      setStatus('error')
    }

    if (window.google?.accounts?.id) {
      initializeGoogle()
    } else {
      script = document.getElementById(
        'google-identity-services'
      )

      if (!script) {
        script = document.createElement('script')
        script.id = 'google-identity-services'
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true
        script.defer = true
      }

      script.addEventListener('load', initializeGoogle)
      script.addEventListener('error', handleScriptError)

      if (!script.isConnected) {
        document.head.appendChild(script)
      }
    }

    return () => {
      isActive = false

      if (script) {
        script.removeEventListener('load', initializeGoogle)
        script.removeEventListener('error', handleScriptError)
      }

      window.clearTimeout(timerRef.current)
    }
  }, [handleClick, label])

  const message = {
    loading: 'Memverifikasi akun Google melalui server...',
    success: 'Autentikasi Google berhasil.',
    error: errorMessage,
  }[status]

  return (
    <div className="w-full">
      <div
        ref={buttonRef}
        className={`flex min-h-12 w-full justify-center ${
          status === 'loading'
            ? 'pointer-events-none opacity-60'
            : ''
        }`}
      />

      {message && (
        <p
          role={status === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-center text-xs ${
            status === 'error'
              ? 'text-red-700'
              : status === 'success'
                ? 'text-green-700'
                : 'text-gray-500'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  )
}