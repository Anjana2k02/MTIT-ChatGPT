import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function MainLayout() {
    const { isAuthenticated, user, logout } = useAuth()

    return (
        <div className="app-shell">
            <header className="app-header">
                <div className="brand">Vehical Rapair System - ChatGPT</div>
                <nav className="nav-links">
                    <NavLink to="/" className="nav-link">Home</NavLink>
                    {isAuthenticated ? (
                        <>
                            <NavLink to="/intake" className="nav-link">Intake</NavLink>
                            <NavLink to="/vehicles" className="nav-link">Vehicles</NavLink>
                            <NavLink to="/secure" className="nav-link">Secure</NavLink>
                            <button className="btn ghost" onClick={logout} type="button">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className="nav-link">Login</NavLink>
                            <NavLink to="/register" className="nav-link">Register</NavLink>
                        </>
                    )}
                </nav>
            </header>
            <main className="app-main">
                {isAuthenticated && user ? (
                    <div className="welcome">Welcome, {user.username}</div>
                ) : null}
                <Outlet />
            </main>
        </div>
    )
}
