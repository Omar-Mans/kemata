'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [supabase] = useState(() => createClient())
  const router = useRouter()

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    const { error: resetError } = await supabase.auth.updateUser({
      password: password
    })

    if (resetError) {
      setError(resetError.message)
      setLoading(false)
    } else {
      alert('Password updated successfully!')
      router.push('/auth?type=signin')
    }
  }

  return (
    <div className="reset-container">
      <Link href="/auth" className="back-link">
        <i className="fa-solid fa-arrow-left"></i> Back to Login
      </Link>
      
      <form className="reset-form" onSubmit={handleReset}>
        <h1>New Password</h1>
        <p>Please enter your new password below.</p>
        
        <div className="input-group">
          <input 
            type="password" 
            placeholder="New Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>
        
        <div className="input-group">
          <input 
            type="password" 
            placeholder="Confirm New Password" 
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
            required 
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'UPDATING...' : 'UPDATE PASSWORD'}
        </button>

        {error && <p className="error-msg">{error}</p>}
      </form>

      <style jsx>{`
        .reset-container {
          min-height: 100vh;
          background: #111;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          color: white;
          font-family: 'Inter', sans-serif;
        }

        .back-link {
          position: absolute;
          top: 30px;
          left: 30px;
          color: #ccc;
          text-decoration: none;
          transition: color 0.3s;
        }

        .back-link:hover {
          color: #D4AF37;
        }

        .reset-form {
          background: #1a1a1a;
          padding: 3rem;
          border-radius: 20px;
          width: 100%;
          max-width: 450px;
          text-align: center;
          border: 1px solid rgba(212, 175, 55, 0.2);
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        }

        h1 {
          color: #D4AF37;
          margin-bottom: 0.5rem;
        }

        p {
          color: #ccc;
          margin-bottom: 2rem;
        }

        .input-group {
          margin-bottom: 1.5rem;
        }

        input {
          width: 100%;
          padding: 1rem;
          background: #000;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          color: white;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
        }

        input:focus {
          border-color: #D4AF37;
          box-shadow: 0 0 15px rgba(212, 175, 55, 0.2);
        }

        .submit-btn {
          width: 100%;
          padding: 1rem;
          background: transparent;
          border: 1px solid #D4AF37;
          color: #D4AF37;
          border-radius: 12px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s;
          letter-spacing: 1px;
        }

        .submit-btn:hover {
          background: #D4AF37;
          color: #000;
        }

        .error-msg {
          color: #ff6b6b;
          margin-top: 1rem;
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  )
}
