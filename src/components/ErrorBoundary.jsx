import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="container mt-5" role="alert">
          <div className="alert alert-danger">
            <h5 className="alert-heading">No se pudo mostrar esta pantalla</h5>
            <p className="mb-3">Ocurrió un error inesperado. Tu información guardada no se perdió; puedes reintentar o volver al inicio.</p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-sm btn-dark" style={{ minHeight: '44px' }} onClick={() => window.location.reload()}>
                Recargar
              </button>
              <a className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center" style={{ minHeight: '44px' }} href="/">
                Ir al inicio
              </a>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
