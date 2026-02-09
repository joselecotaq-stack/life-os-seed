import React from 'react'

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true }
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error boundary caught:', error, errorInfo)
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '40px', textAlign: 'center', color: '#F5F1E8' }}>
                    <h2>Algo salió mal</h2>
                    <button onClick={() => window.location.reload()} style={{
                        marginTop: '20px',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        background: '#D4AF37',
                        color: '#1a1a1a',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}>
                        Recargar página
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}
