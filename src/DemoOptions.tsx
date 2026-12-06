import { useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'

/** Each option: its label, and how it is kept in the address */
const OPTIONS = {
  compact: { label: 'Compact', param: 'variant', value: 'compact' },
  mockup: { label: 'Real world', param: 'mockup', value: '1' },
  night: { label: 'Night', param: 'night', value: '1' },
  day: { label: 'Day', param: 'day', value: '1' },
}

type Name = keyof typeof OPTIONS
export type Options = Record<Name, boolean>

/**
 * The demo's options, kept in the address so a link shows the same view:
 * ?variant=compact, ?mockup=1, ?night=1, ?day=1
 */
export function useDemoOptions() {
  const [params, setParams] = useSearchParams()
  const options = Object.fromEntries(
    Object.entries(OPTIONS).map(([name, { param, value }]) => [
      name,
      params.get(param) === value,
    ])
  ) as Options

  /** Turns an option on or off, keeping the others */
  const setOption = (name: Name, on: boolean) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        const { param, value } = OPTIONS[name]
        if (on) next.set(param, value)
        else next.delete(param)
        return next
      },
      { replace: true }
    )

  return [options, setOption] as const
}

const darkQuery = '(prefers-color-scheme: dark)'

/** Whether the device is in dark mode, kept up to date */
export function useSystemDark() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(darkQuery)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia(darkQuery).matches
  )
}

/**
 * Whether the scene is at night: the device's mode, unless an option turns it the other
 * way. On a dark device the option is Day, on a light one Night
 */
export function isNight(options: Options, systemDark: boolean) {
  return systemDark ? !options.day : options.night
}

/** The checkboxes beside the flight picker */
export function DemoOptions({
  options,
  onChange,
}: {
  options: Options
  onChange: (name: Name, on: boolean) => void
}) {
  // Only the option that turns the scene away from the device's mode
  const systemDark = useSystemDark()
  const names = (Object.keys(OPTIONS) as Name[]).filter(
    (name) => name !== (systemDark ? 'night' : 'day')
  )
  return (
    <div className="demo-options">
      {names.map((name) => (
        <label key={name}>
          <input
            type="checkbox"
            checked={options[name]}
            onChange={(e) => onChange(name, e.target.checked)}
          />
          {OPTIONS[name].label}
        </label>
      ))}
    </div>
  )
}
