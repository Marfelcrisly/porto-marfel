import { useEffect, useState } from 'react'

const format = (timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

/** Local time in a given IANA time zone, updated every second. Announced politely, not live. */
export function LiveClock({ timeZone, className }: { timeZone: string; className?: string }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <time className={`tabular-nums ${className ?? ''}`} dateTime={now.toISOString()}>
      {format(timeZone).format(now)}
    </time>
  )
}
