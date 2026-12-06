import { Analytics } from '@vercel/analytics/react'
import { useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { flightPath, flights, flightTitle } from './data/flights'
import type { Flight } from './data/types'
import {
  DemoOptions,
  isNight,
  useDemoOptions,
  useSystemDark,
} from './DemoOptions'
import { FlightPlayer } from './lib/FlightPlayer'
import { Mockup } from './Mockup'

/**
 * The demo site: the player for the flight in the address, sized to fit the window, with
 * options for the compact variant, a cabin photo around it, and night or day (whichever
 * the device's mode is not), and a footer
 * with the author. ?no-footer=1 leaves the footer out, for embeds.
 */
function App({ flight }: { flight: Flight }) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const [options, setOption] = useDemoOptions()
  const { mockup } = options
  const night = isNight(options, useSystemDark())
  const variant = options.compact ? 'compact' : 'map'
  const [params] = useSearchParams()
  const footer = params.get('no-footer') !== '1'

  // The page follows the scene: <body> has the theme's colours
  useEffect(() => {
    document.body.dataset.theme = night ? 'dark' : 'light'
    return () => {
      delete document.body.dataset.theme
    }
  }, [night])

  return (
    <main className={`demo ${footer ? 'with-footer' : ''}`}>
      <title>{`${flightTitle(flight)} · Flight progress prototype`}</title>
      <FlightPlayer
        flight={flight}
        flights={flights}
        // Another flight, the same options
        onSelectFlight={(f) => navigate({ pathname: flightPath(f), search })}
        variant={variant}
        theme={night ? 'dark' : 'light'}
        toolbar={<DemoOptions options={options} onChange={setOption} />}
        frame={
          mockup
            ? (scene) => (
                <Mockup variant={variant} night={night}>
                  {scene}
                </Mockup>
              )
            : undefined
        }
        className={`demo-player ${mockup ? 'with-mockup' : ''}`}
      />
      {footer && (
        <footer className="demo-footer">
          Designed by Adam Plesník —{' '}
          <a href="https://adamplesnik.com" target="_blank">
            adamplesnik.com
          </a>
        </footer>
      )}
      <Analytics />
    </main>
  )
}

export default App
