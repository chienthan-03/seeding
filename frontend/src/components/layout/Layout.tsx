import type { ReactNode } from 'react'

import { Sidebar } from '@/components/layout/Sidebar'

type LayoutProps = {
  children: ReactNode
}

export const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="bg-background flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  )
}
