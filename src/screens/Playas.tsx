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

type DatosMarinos = {
  hourly: {
    time: string[]
    wave_height: number[]
    wave_period: number[]
    sea_surface_temperature: number[]
  }
}

type DatosForecast = {
  hourly: {
    time: string[]
    uv_index: number[]
    temperature_2m: number[]
    wind_speed_10m: number[]
  }
}

type FranjaDatos = {
  nombre: string
  dia: string
  oleaje: number
  periodo: number
  tempAgua: number
  uv: number
  tempAire: number
  viento: number
}

const getFranjaDeHora = (hora: number): string => {
  if (hora >= 6 && hora < 14) return 'Mañana'
  if (hora >= 14 && hora < 22) return 'Tarde'
  return 'Noche'
}

function BeachDetail({ playa, onBack }: { playa: Playa; onBack: () => void }) {
  const [marinos, setMarinos] = useState<DatosMarinos | null>(null)
  const [forecast, setForecast] = useState<DatosForecast | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setCargando(true)
    setError(null)

    const urlMarine = `https://marine-api.open-meteo.com/v1/marine?latitude=${playa.lat}&longitude=${playa.lon}&hourly=wave_height,wave_period,sea_surface_temperature&timezone=Europe%2FMadrid&forecast_days=3`
    const urlForecast = `https://api.open-meteo.com/v1/forecast?latitude=${playa.lat}&longitude=${playa.lon}&hourly=uv_index,temperature_2m,wind_speed_10m&timezone=Europe%2FMadrid&forecast_days=3`

    Promise.all([
      fetch(urlMarine).then((res) => {
        if (!res.ok) throw new Error('Error al cargar datos marinos')
        return res.json()
      }),
      fetch(urlForecast).then((res) => {
        if (!res.ok) throw new Error('Error al cargar previsión meteorológica')
        return res.json()
      }),
    ])
      .then(([dataMarine, dataForecast]: [DatosMarinos, DatosForecast]) => {
        setMarinos(dataMarine)
        setForecast(dataForecast)
        setCargando(false)
      })
      .catch((err) => {
        setError(err.message)
        setCargando(false)
      })
  }, [playa])

  const getFranjas = (): FranjaDatos[] => {
    if (!marinos || !forecast) return []

    const resultado: FranjaDatos[] = []
    const ahora = new Date()
    ahora.setMinutes(0, 0, 0)

    const franjasHoy = FRANJAS.map((f) => {
      const fecha = new Date(ahora)
      fecha.setHours(f.inicio, 0, 0, 0)
      if (f.inicio < 6) fecha.setDate(fecha.getDate() + 1)
      return { ...f, fecha }
    }).filter((f) => f.fecha >= ahora)

    const siguientes = FRANJAS.map((f) => {
      const fecha = new Date(ahora)
      fecha.setDate(fecha.getDate() + 1)
      fecha.setHours(f.inicio, 0, 0, 0)
      if (f.inicio < 6) fecha.setDate(fecha.getDate() + 1)
      return { ...f, fecha }
    })

    const todas = [...franjasHoy, ...siguientes].slice(0, 3)

    todas.forEach((f) => {
      const horas = marinos.hourly.time
        .map((t, i) => ({ t, i }))
        .filter(({ t }) => {
          const fecha = new Date(t)
          return fecha >= f.fecha && fecha < new Date(f.fecha.getTime() + 8 * 60 * 60 * 1000)
        })

      if (horas.length === 0) return

      const oleajeMedia = horas.reduce((acc, { i }) => acc + (marinos.hourly.wave_height[i] ?? 0), 0) / horas.length
      const periodoMedia = horas.reduce((acc, { i }) => acc + (marinos.hourly.wave_period[i] ?? 0), 0) / horas.length
      const tempAguaMedia = horas.reduce((acc, { i }) => acc + (marinos.hourly.sea_surface_temperature[i] ?? 0), 0) / horas.length

      const forecastHoras = forecast.hourly.time
        .map((t, i) => ({
          t,
          i,
          uv: forecast.hourly.uv_index[i],
          temp: forecast.hourly.temperature_2m[i],
          viento: forecast.hourly.wind_speed_10m[i],
        }))
        .filter(({ t }) => {
          const fecha = new Date(t)
          return fecha >= f.fecha && fecha < new Date(f.fecha.getTime() + 8 * 60 * 60 * 1000)
        })

      const uvMax = forecastHoras.length > 0 ? Math.max(...forecastHoras.map((h) => h.uv ?? 0)) : 0
      const tempAireMedia = forecastHoras.length > 0 ? forecastHoras.reduce((acc, h) => acc + (h.temp ?? 0), 0) / forecastHoras.length : 0
      const vientoMedio = forecastHoras.length > 0 ? forecastHoras.reduce((acc, h) => acc + (h.viento ?? 0), 0) / forecastHoras.length : 0

      resultado.push({
        nombre: getFranjaDeHora(f.inicio),
        dia: f.fecha.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }),
        oleaje: oleajeMedia,
        periodo: periodoMedia,
        tempAgua: tempAguaMedia,
        uv: uvMax,
        tempAire: tempAireMedia,
        viento: vientoMedio,
      })
    })

    return resultado
  }

  const franjas = getFranjas()

  const getNivelUV = (uv: number): string => {
    if (uv < 3) return 'Bajo'
    if (uv < 6) return 'Moderado'
    if (uv < 8) return 'Alto'
    if (uv < 11) return 'Muy alto'
    return 'Extremo'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <button
        onClick={onBack}
        style={{
          background: 'rgba(255, 255, 255, 0.15)',
          color: 'var(--text-color)',
          border: '1px solid var(--accent-color)',
          borderRadius: '8px',
          padding: '8px 14px',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          cursor: 'pointer',
          alignSelf: 'flex-start',
        }}
      >
        ← Volver al listado de playas
      </button>

      <div style={{ background: 'rgba(26, 26, 26, 0.85)', borderRadius: '14px', padding: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <h2 style={{ fontSize: '1.3rem', color: 'var(--accent-color)', marginBottom: '6px' }}>{playa.nombre}</h2>
        <p style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '12px', lineHeight: '1.4' }}>{playa.descripcion}</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>Lat/Lon: {playa.lat.toFixed(3)}, {playa.lon.toFixed(3)}</span>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${playa.lat},${playa.lon}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: 'bold', fontSize: '0.85rem' }}
          >
            Cómo llegar ↗
          </a>
        </div>
      </div>

      <h3 style={{ fontSize: '1.1rem', marginTop: '5px', textAlign: 'center', color: 'var(--accent-color)' }}>
        Previsión Meteorológica y Marina
      </h3>

      {cargando && <p style={{ textAlign: 'center', padding: '20px' }}>Cargando previsión marina y meteorológica...</p>}
      {error && <p style={{ textAlign: 'center', color: '#f39c12', padding: '20px' }}>{error}</p>}

      {!cargando && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {franjas.map((f, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span>{f.nombre}</span>
                <span style={{ fontSize: '0.9rem', color: 'var(--accent-color)', fontWeight: 'bold' }}>{f.dia}</span>
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>🌊 Oleaje</p>
                  <p style={{ fontSize: '1.4rem', fontWeight: 'bold', lineHeight: 1.1 }}>{f.oleaje.toFixed(1)} m</p>
                  <p style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '2px' }}>Periodo: {f.periodo.toFixed(1)}s</p>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>💧 Temp. Agua</p>
                  <p style={{ fontSize: '1.4rem', fontWeight: 'bold', lineHeight: 1.1 }}>{f.tempAgua.toFixed(1)}°C</p>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>🌡️ Temp. Aire</p>
                  <p style={{ fontSize: '1.4rem', fontWeight: 'bold', lineHeight: 1.1 }}>{f.tempAire.toFixed(1)}°C</p>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '2px' }}>💨 Viento</p>
                  <p style={{ fontSize: '1.4rem', fontWeight: 'bold', lineHeight: 1.1 }}>{f.viento.toFixed(1)} km/h</p>
                </div>
              </div>
              <div style={{ marginTop: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '8px', textAlign: 'center', fontSize: '0.85rem' }}>
                <span>☀️ Índice UV máx: <strong>{f.uv.toFixed(1)}</strong> ({getNivelUV(f.uv)})</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Playas() {
  const [selectedPlaya, setSelectedPlaya] = useState<Playa | null>(null)

  if (selectedPlaya) {
    return <BeachDetail playa={selectedPlaya} onBack={() => setSelectedPlaya(null)} />
  }

  return (
    <div style={{ padding: '15px' }}>
      <h2 style={{ fontSize: '1.4rem', marginBottom: '15px', textAlign: 'center', textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }}>
        Playas y Calas de Alcossebre
      </h2>

      <p style={{ textAlign: 'center', fontSize: '0.85rem', opacity: 0.8, marginBottom: '20px' }}>
        Selecciona una playa para ver su previsión meteorológica y marina detallada.
      </p>

      <div style={{ display: 'grid', gap: '15px' }}>
        {PLAYAS.map(p => (
          <div
            key={p.id}
            onClick={() => setSelectedPlaya(p)}
            style={{
              background: 'rgba(26, 26, 26, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              padding: '15px',
              backdropFilter: 'blur(6px)',
              cursor: 'pointer',
              transition: 'transform 0.2s, border-color 0.2s'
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
              <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>
                Ver previsión y acceso ↗
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
