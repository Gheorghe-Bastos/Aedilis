"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FolderKanban, Settings, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { Profile } from "@/components/profile"

const navItems = [
  { label: "Projetos", href: "/projetos", icon: FolderKanban },
  { label: "Conta", href: "/conta", icon: User },
  { label: "Configurações", href: "/configuracoes", icon: Settings },
]

function isItemActive(pathname: string, href: string) {
  if (href === "/projetos") {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      pathname.startsWith("/quadros/")
    )
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SideBar() {
  const pathname = usePathname()

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center gap-1 overflow-x-auto border-b border-sidebar-border bg-sidebar px-3 py-2 text-sidebar-foreground md:hidden">
        <Link
          href="/projetos"
          className="mr-2 shrink-0 text-base font-semibold tracking-tight"
        >
          Vilicus
        </Link>
        {navItems.map((item) => {
          const isActive = isItemActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon icon={item.icon} size="xs" />
              {item.label}
            </Link>
          )
        })}
      </header>

      <aside className="sticky top-0 hidden h-screen w-44 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border px-6">
          <Link href="/projetos" className="text-lg font-semibold tracking-tight">
            Vilicus
          </Link>
        </div>
        <nav
          aria-label="Navegação principal"
          className="flex flex-1 flex-col gap-1 p-3"
        >
          {navItems.map((item) => {
            const isActive = isItemActive(pathname, item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon icon={item.icon} />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-sidebar-border p-2">
          <Profile />
        </div>
      </aside>
    </>
  )
}
