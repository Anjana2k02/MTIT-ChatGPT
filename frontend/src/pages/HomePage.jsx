import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function HomePage() {
    const { isAuthenticated } = useAuth()

    return (
        <section className="hero">
            <div className="hero-content">
                <h1>Secure login for your MTIT platform</h1>
                <p>
                    A production-ready authentication stack with JWT, Spring Boot, and a clean React UI.
                </p>
                <div className="hero-actions">
                    {isAuthenticated ? (
                        <Link className="btn primary" to="/intake">Go to Intake Form</Link>
                    ) : (
                        <>
                            <Link className="btn primary" to="/login">Login</Link>
                            <Link className="btn secondary" to="/register">Register</Link>
                        </>
                    )}
                </div>
            </div>
            <div className="hero-panel">
                <div className="stat">
                    <span className="stat-label">Token Security</span>
                    <span className="stat-value">JWT + BCrypt</span>
                </div>
                <div className="stat">
                    <span className="stat-label">Backend</span>
                    <span className="stat-value">Spring Boot 3</span>
                </div>
                <div className="stat">
                    <span className="stat-label">Frontend</span>
                    <span className="stat-value">React + Vite</span>
                </div>
            </div>
        </section>
    )
}
