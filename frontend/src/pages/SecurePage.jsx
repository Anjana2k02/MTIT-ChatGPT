import { useEffect, useState } from 'react'
import { getSecureMessage } from '../services/authService'

export function SecurePage() {
    const [data, setData] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await getSecureMessage()
                setData(response)
            } catch (err) {
                const message = err?.response?.data?.message || 'Failed to load secure data.'
                setError(message)
            }
        }

        loadData()
    }, [])

    return (
        <section className="secure-card">
            <h1>Secure Zone</h1>
            <p>This page is protected by JWT authentication.</p>
            {error ? <div className="alert error">{error}</div> : null}
            {data ? (
                <div className="secure-data">
                    <div><strong>Status:</strong> {data.status}</div>
                    <div><strong>Message:</strong> {data.message}</div>
                    <div><strong>Timestamp:</strong> {data.timestamp}</div>
                </div>
            ) : null}
        </section>
    )
}
