import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
    const navigate = useNavigate()
    const { login } = useAuth()
    const [form, setForm] = useState({ usernameOrEmail: '', password: '' })
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleChange = (event) => {
        const { name, value } = event.target
        setForm((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setIsSubmitting(true)

        try {
            await login(form)
            navigate('/intake')
        } catch (err) {
            const message = err?.response?.data?.message || 'Login failed. Please try again.'
            setError(message)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className="auth-card">
            <div className="auth-header">
                <h1>Welcome back</h1>
                <p>Sign in to access your workspace.</p>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>Username or Email</span>
                    <input
                        name="usernameOrEmail"
                        type="text"
                        value={form.usernameOrEmail}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                    />
                </label>
                <label className="field">
                    <span>Password</span>
                    <input
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        required
                    />
                </label>
                {error ? <div className="alert error">{error}</div> : null}
                <button className="btn primary" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Signing in...' : 'Login'}
                </button>
            </form>
            <div className="auth-footer">
                <span>New here?</span>
                <Link to="/register">Create an account</Link>
            </div>
        </section>
    )
}
