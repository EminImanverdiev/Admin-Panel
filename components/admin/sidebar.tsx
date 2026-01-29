"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  GraduationCap,
  Video,
  Users,
  UserCheck,
  Shield,
  Settings,
  LogOut,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"

const menuItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/courses", icon: GraduationCap, label: "Kurslar" },
  { href: "/admin/videos", icon: Video, label: "Videolar" },
  { href: "/admin/teachers", icon: UserCheck, label: "Müəllimlər" },
  { href: "/admin/students", icon: Users, label: "Tələbələr" },
  { href: "/admin/permissions", icon: Shield, label: "İcazələr" },
  { href: "/admin/statistics", icon: BarChart3, label: "Statistika" },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-slate-900 text-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-slate-700 px-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        <div>
          <span className="font-bold text-sky-400">Skill</span>
          <span className="font-bold text-blue-400">UP</span>
          <span className="font-bold text-blue-500">IT</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 p-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-slate-700 p-4">
        <Link
          href="/admin/settings"
          className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <Settings className="h-5 w-5" />
          Ayarlar
        </Link>
        <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
          <LogOut className="h-5 w-5" />
          Çıxış
        </button>
      </div>
    </aside>
  )
}
