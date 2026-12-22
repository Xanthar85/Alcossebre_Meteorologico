import { useState, useEffect, useRef } from 'react'
import { Analytics } from "@vercel/analytics/react";
import Inicio from './screens/Inicio'
import Prevision from './screens/Prevision'
import Playas from './screens/Playas'

const TABS = ['inicio', 'prevision', 'playas'] as const
type Tab = (typeof TABS)[number]

const FOTOS = [
  '/assets/alcossebre/36883928_10216416909886400_7231506044810166272_n.jpg',
  '/assets/alcossebre/36899967_10216416910166407_5256096825550569472_n.jpg',
  '/assets/alcossebre/40390774_10216542898630080_6259079355406745600_n.jpg',
  '/assets/alcossebre/49122716_10217590993947665_1150930525272145920_n.jpg',
  '/assets/alcossebre/73291301_2474897625929357_7234490450080432128_n.jpg',
  '/assets/alcossebre/938169599_29419235297735136_1953829469152160168_n.jpg',
  '/assets/alcossebre/939708226_29419235347735131_78957167281030831_n.jpg',
  '/assets/alcossebre/Alcala_de_Xivert_3.jpg',
  '/assets/alcossebre/Playa_de_las_Fuentes001_0318.jpg',
  '/assets/alcossebre/729099577_965556589816110_8369008777355072637_n.jpg',
  '/assets/alcossebre/905750417_1648451467030733_6857974455657589592_n.jpg',
  '/assets/alcossebre/911814194_29084741221184969_4391483961225965070_n.jpg',
  '/assets/alcossebre/921127369_3225365767659842_7412205870721953251_n.jpg',
  '/assets/alcossebre/926501788_10240949672213402_5466497482291452503_n.jpg',
  '/assets/alcossebre/932397180_10163400154975588_4635033276276212981_n.jpg'
]

export default function App() {
  const [tab, setTab] = useState<Tab>(() => {
    const guardado = localStorage.getItem('AlcossebreMeteo_tab')
    if (guardado === 'inicio' || guardado === 'prevision' || guardado === 'playas') {
      return guardado
    }
    return 'inicio'
  })
  const [fotoActual, setFotoActual] = useState(FOTOS[0])
  const [bannerInstalacion, setBannerInstalacion] = useState(false)
  const [eventoInstalacion, setEventoInstalacion] = useState<any>(null)
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const bloqueandoScrollRef = useRef(false)
  const scrollTimerRef = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem('AlcossebreMeteo_tab', tab)
  }, [tab])

  useEffect(() => {
    const random = Math.floor(Math.random() * FOTOS.length)
    setFotoActual(FOTOS[random])
  }, [])

  useEffect(() => {
    const manejarBeforeInstall = (e: Event) => {
      e.preventDefault()
      setEventoInstalacion(e)
      setBannerInstalacion(true)
    }

    window.addEventListener('beforeinstallprompt', manejarBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', manejarBeforeInstall)
  }, [])

  useEffect(() => {
    const manejarAppInstalled = () => {
      setBannerInstalacion(false)
      setEventoInstalacion(null)
    }

    window.addEventListener('appinstalled', manejarAppInstalled)
    return () => window.removeEventListener('appinstalled', manejarAppInstalled)
  }, [])

  const compartirApp = () => {
    if (navigator.share) {
      navigator.share({
        title: 'AlcossebreMeteo',
        text: 'Mira el tiempo en Alcossebre con AlcossebreMeteo',
        url: window.location.origin,
      }).catch((error) => console.log('Error al compartir', error));
    } else {
      alert('Tu navegador no soporta la función de compartir. Puedes copiar la URL: ' + window.location.origin);
    }
  };

  useEffect(() => {
    const el = carouselRef.current
    if (!el) return
    const idx = TABS.indexOf(tab)
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'auto' })
  }, [])

  useEffect(() => {
    const manejarResize = () => {
      const el = carouselRef.current
      if (!el) return
      const idx = TABS.indexOf(tab)
      el.scrollTo({ left: idx * el.clientWidth, behavior: 'auto' })
    }
    window.addEventListener('resize', manejarResize)
    return () => window.removeEventListener('resize', manejarResize)
  }, [tab])

  const irAPestana = (nuevaTab: Tab) => {
    setTab(nuevaTab)
    const el = carouselRef.current
    if (!el) return
    const idx = TABS.indexOf(nuevaTab)
    bloqueandoScrollRef.current = true
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' })
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = window.setTimeout(() => {
      bloqueandoScrollRef.current = false
    }, 450)
  }

  const manejarScrollCarrusel = () => {
    if (bloqueandoScrollRef.current) return
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = window.setTimeout(() => {
      const el = carouselRef.current
      if (!el || el.clientWidth === 0) return
      const idx = Math.round(el.scrollLeft / el.clientWidth)
      const nuevaTab = TABS[Math.max(0, Math.min(TABS.length - 1, idx))]
      if (nuevaTab !== tab) {
        setTab(nuevaTab)
      }
    }, 70)
  }

  return (
    <div className="app-container" style={{ backgroundImage: `url(${fotoActual})` }}>
      <Analytics />
      <div className="content">
        <header style={{ textAlign: 'center', marginBottom: '20px', position: 'relative' }}>
          <h1 style={{ fontSize: '2rem', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
            AlcossebreMeteo
          </h1>
          <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Alcossebre</p>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px', position: 'relative', zIndex: 2, pointerEvents: 'auto' }}>
            <a 
              href="https://ko-fi.com/xanthar" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(243, 156, 18, 0.2)',
                border: '1px solid var(--accent-color)',
                color: 'var(--accent-color)',
                padding: '8px 16px',
                borderRadius: '20px',
                textDecoration: 'none',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                position: 'relative',
                zIndex: 2,
                pointerEvents: 'auto',
                cursor: 'pointer'
              }}
            >
              ☕ Apoya a AlcossebreMeteo
            </a>
          </div>
          
          <button 
            onClick={compartirApp} 
            style={{ 
              position: 'absolute', 
              top: '0', 
              right: '0', 
              background: 'transparent', 
              border: 'none', 
              cursor: 'pointer',
              padding: '5px'
            }}
            title="Compartir app"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
          </button>
        </header>

        {bannerInstalacion && (
          <div
            style={{
              background: 'rgba(243, 156, 18, 0.2)',
              border: '1px solid var(--accent-color)',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '15px',
              textAlign: 'center',
            }}
          >
            {eventoInstalacion ? (
              <>
                <p style={{ fontSize: '0.9rem', marginBottom: '10px' }}>
                  Instala AlcossebreMeteo en tu móvil para acceder más rápido
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                  <button
                    onClick={() => {
                      eventoInstalacion.prompt()
                      setBannerInstalacion(false)
                    }}
                    style={{
                      background: 'var(--accent-color)',
                      color: '#1a1a1a',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 14px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    Instalar ahora
                  </button>
                  <button
                    onClick={() => setBannerInstalacion(false)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      color: 'var(--text-color)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 14px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    Cerrar
                  </button>
                </div>
              </>
            ) : (
              <>
                <p style={{ fontSize: '0.9rem', marginBottom: '8px', fontWeight: 'bold' }}>
                  Cómo instalar AlcossebreMeteo:
                </p>
                <p style={{ fontSize: '0.85rem', marginBottom: '10px', lineHeight: '1.4', opacity: '0.9' }}>
                  • <b>Android (Chrome):</b> Pulsa el menú (⋮) arriba a la derecha y selecciona <em>"Instalar aplicación"</em> o <em>"Añadir a la pantalla de inicio"</em>.<br />
                  • <b>iPhone / iPad (Safari):</b> Pulsa el botón de <strong>Compartir</strong> (cuadrado con flecha) y selecciona <em>"Añadir a pantalla de inicio"</em>.
                </p>
                <button
                  onClick={() => setBannerInstalacion(false)}
                  style={{
                    background: 'var(--accent-color)',
                    color: '#1a1a1a',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                  }}
                >
                  Entendido
                </button>
              </>
            )}
          </div>
        )}

        <div
          ref={carouselRef}
          className="tabs-carousel"
          onScroll={manejarScrollCarrusel}
        >
          <div className="tab-slide">
            <Inicio />
          </div>
          <div className="tab-slide">
            <Prevision />
          </div>
          <div className="tab-slide">
            <Playas />
          </div>
        </div>

        <p className="aviso-no-oficial">
          App meteorológica no oficial de carácter informativo.
        </p>
      </div>

      <nav className="bottom-nav">
        <button className={tab === 'inicio' ? 'active' : ''} onClick={() => irAPestana('inicio')}>
          Ahora
        </button>
        <button className={tab === 'prevision' ? 'active' : ''} onClick={() => irAPestana('prevision')}>
          Previsión
        </button>
        <button className={tab === 'playas' ? 'active' : ''} onClick={() => irAPestana('playas')}>
          Playas
        </button>
      </nav>
    </div>
  )
}
