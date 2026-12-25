import type { ReactNode } from 'react'

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-backdrop linen-screen">
      <div className="phone-stage">{children}</div>
    </div>
  )
}
