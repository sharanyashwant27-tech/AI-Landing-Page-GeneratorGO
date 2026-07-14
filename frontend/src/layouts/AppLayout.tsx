import { Suspense, type ReactNode } from 'react'

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
      Loading…
    </div>
  )
}

interface Props {
  children: ReactNode
}

export default function AppLayout({ children }: Props) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>
}
