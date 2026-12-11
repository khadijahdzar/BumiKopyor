import { Outlet } from 'react-router-dom'
import AdminNavigation from './AdminNavigation'

export default function AdminLayout() {
  return (
    <div className="mx-auto max-w-[1440px] px-3 pb-12 pt-4 sm:px-5 md:px-8 md:pt-5">
      <AdminNavigation />
      <div className="mt-3.5">
        <Outlet />
      </div>
    </div>
  )
}
