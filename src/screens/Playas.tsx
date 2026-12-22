// src/screens/Playas.tsx
import { useState, useEffect } from 'react'

type Franja = {
  nombre: string
  inicio: number
  fin: number
}

const FRANJAS: Franja[] = [
  { nombre: 'Mañana', inicio: 6, fin: 14 },
  { nombre: 'Tarde', inicio: 14, fin: 22 },
  { nombre: 'Noche', inicio: 22, fin: 6 },
]

type Playa = {
  id: string
  nombre: string
  descripcion: string
  lat: number
  lon: number
}

const PLAYAS: Playa[] = [
  { id: 'carregador', nombre: 'Playa de Carregador', descripcion: 'Playa céntrica de arena fina y aguas tranquilas, la más amplia de Alcossebre.', lat: 40.2450, lon: 0.2760 },
  { id: 'romana', nombre: 'Playa Romana', descripcion: 'Playa de arena fina rodeada de hermosas dunas naturales.', lat: 40.2380, lon: 0.2740 },
  { id: 'moro', nombre: 'Playa del Moro', descripcion: 'Acogedora playa de arena fina y aguas cristalinas.', lat: 40.2320, lon: 0.2720 },
  { id: 'manyetes', nombre: 'Playa Manyetes (Tropicana)', descripcion: 'Amplia playa semiurbana de arena y bolos junto a urbanizaciones tranquilas.', lat: 40.2220, lon: 0.2680 },
  { id: 'tres-playas', nombre: 'Tres Playas', descripcion: 'Conjunto de tres calas de arena fina separadas por formaciones rocosas.', lat: 40.2150, lon: 0.2650 },
  { id: 'cala-blanca', nombre: 'Cala Blanca', descripcion: 'Cala virgen de cantos rodados y aguas transparentes.', lat: 40.2520, lon: 0.2790 },
  { id: 'cala-mundina', nombre: 'Cala Mundina', descripcion: 'Cala virgent junto al faro de Irta, en pleno corazón del Parque Natural de la Serra d\'Irta.', lat: 40.2620, lon: 0.2850 },
  { id: 'cala-ribamar', nombre: 'Cala Ribamar', descripcion: 'Cala natural rodeada de vegetación mediterránea y acantilados bajos.', lat: 40.2680, lon: 0.2880 },
  { id: 'cala-argilaga', nombre: 'Cala Argilaga', descripcion: 'Tranquila cala virgen de cantos rodados en entorno natural protegido.', lat: 40.2740, lon: 0.2920 },
]

export default function Playas() {
  const [franjaIndex, setFranjaIndex] = useState(0)

  const horaActual = new Date().getHours()
  useEffect(() => {
    if (horaActual >= 6 && horaActual < 14) setFranjaIndex(0)
    else if (horaActual >= 14 && horaActual < 22) setFranjaIndex(1)
    else setFranjaIndex(2)
  }, [horaActual])

  return (
    <div style={{ padding: '15px' }}>
      <h2 style={{ fontSize: '1.4rem', marginBottom: '15px', textAlign: 'center', textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }}>
        Playas y Calas de Alcossebre
      </h2>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
        {FRANJAS.map((f, idx) => (
          <button
            key={f.nombre}
            onClick={() => setFranjaIndex(idx)}
            style={{
              background: franjaIndex === idx ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.15)',
              color: franjaIndex === idx ? '#1a1a1a' : 'var(--text-color)',
              border: '1px solid var(--accent-color)',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            {f.nombre}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '15px' }}>
        {PLAYAS.map(p => (
          <div
            key={p.id}
            style={{
              background: 'rgba(26, 26, 26, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              padding: '15px',
              backdropFilter: 'blur(6px)'
            }}
          >
            <h3 style={{ fontSize: '1.1rem', marginBottom: '6px', color: 'var(--accent-color)' }}>
              {p.nombre}
            </h3>
            <p style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '10px', lineHeight: '1.4' }}>
              {p.descripcion}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', opacity: 0.7 }}>
              <span>Lat/Lon: {p.lat.toFixed(3)}, {p.lon.toFixed(3)}</span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: 'bold' }}
              >
                Cómo llegar ↗
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
