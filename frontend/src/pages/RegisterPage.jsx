import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function RegisterPage() {
    const navigate = useNavigate()
    const { register } = useAuth()
    const [form, setForm] = useState({ username: '', email: '', password: '' })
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
            await register(form)
            navigate('/secure')
        } catch (err) {
            const message = err?.response?.data?.message || 'Registration failed. Please try again.'
            setError(message)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className="auth-card">
            <div className="auth-header">
                <h1>Create account</h1>
                <p>Start building with a secure workspace.</p>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>Username</span>
                    <input
                        name="username"
                        type="text"
                        value={form.username}
                        onChange={handleChange}
                        placeholder="yourname"
                        required
                    />
                </label>
                <label className="field">
                    <span>Email</span>
                    <input
                        name="email"
                        type="email"
                        value={form.email}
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
                    {isSubmitting ? 'Creating...' : 'Register'}
                </button>
            </form>
            <div className="auth-footer">
                <span>Already have an account?</span>
                <Link to="/login">Login</Link>
            </div>
        </section>
    )
}
