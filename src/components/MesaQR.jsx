import { QRCodeSVG } from 'qrcode.react'

function MesaQR({ mesaId, size = 200 }) {
  const url = `${window.location.origin}/menu?mesa=${encodeURIComponent(mesaId)}`

  return (
    <div className="text-center">
      <div className="d-inline-block p-3 rounded shadow" style={{ backgroundColor: '#FFFFFF' }}>
        <QRCodeSVG value={url} size={size} />
      </div>
      <p className="mt-2 text-muted">Mesa {mesaId}</p>
      <small className="text-muted">{url}</small>
    </div>
  )
}

export default MesaQR
