import { Outlet } from 'react-router'
import { TopBar } from './TopBar'

export function AppLayout() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <TopBar />
      <main className="mx-auto w-full max-w-[90rem]">
        <Outlet />
      </main>
    </div>
  )
}
