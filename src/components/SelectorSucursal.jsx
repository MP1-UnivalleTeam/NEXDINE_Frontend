import { colores, tarjeta } from '../styles/tokens.js'

function SelectorSucursal({ sucursales = [], seleccionada = null, onSeleccionar }) {
  if (!sucursales.length) return null

  const handleChange = (evento) => {
    const sucursal = sucursales.find(item => String(item.id) === evento.target.value)
    if (onSeleccionar) onSeleccionar(sucursal || null)
  }

  return (
    <div id="selector-sucursal" className="card mb-3" style={tarjeta}>
      <div className="card-body">
        <label htmlFor="menu-sucursal" className="form-label small fw-semibold mb-2">Sucursal</label>
        <select
          id="menu-sucursal"
          className="form-select"
          value={seleccionada?.id || ''}
          onChange={handleChange}
        >
          <option value="">Seleccione una sucursal</option>
          {sucursales.map(sucursal => (
            <option key={sucursal.id} value={sucursal.id}>
              {sucursal.nombre}{sucursal.direccion ? ` — ${sucursal.direccion}` : ''}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default SelectorSucursal
