import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { loginUser, registerUser } from '../services/authService'

const AuthContext = createContext(null)

const storageTokenKey = 'authToken'
const storageUserKey = 'authUser'

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const storedToken = localStorage.getItem(storageTokenKey)
        const storedUser = localStorage.getItem(storageUserKey)
        if (storedToken) {
            setToken(storedToken)
        }
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser))
            } catch {
                localStorage.removeItem(storageUserKey)
            }
        }
        setLoading(false)
    }, [])

    const handleAuthSuccess = (response) => {
        setToken(response.token)
        setUser(response.user)
        localStorage.setItem(storageTokenKey, response.token)
        localStorage.setItem(storageUserKey, JSON.stringify(response.user))
    }

    const login = async (payload) => {
        const response = await loginUser(payload)
        handleAuthSuccess(response)
        return response
    }

    const register = async (payload) => {
        const response = await registerUser(payload)
        handleAuthSuccess(response)
        return response
    }

    const logout = () => {
        setToken(null)
        setUser(null)
        localStorage.removeItem(storageTokenKey)
        localStorage.removeItem(storageUserKey)
    }

    const value = useMemo(
        () => ({
            user,
            token,
            loading,
            isAuthenticated: Boolean(token),
            login,
            register,
            logout,
        }),
        [user, token, loading],
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}
