interface Props {
  message: string
  politeness?: 'polite' | 'assertive'
}

/** Persistent aria-live region for screen reader announcements. */
export default function LiveRegion({ message, politeness = 'polite' }: Props) {
  return (
    <div className="sr-only" role="status" aria-live={politeness} aria-atomic="true">
      {message}
    </div>
  )
}
