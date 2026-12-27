"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { SideBar } from "@/components/sideBar"
import { Footer2 } from "@/components/footer2"
import { useAuth } from "@/lib/auth-context"

const PUBLIC_PATHS = ["/login", "/cadastro"]

export function AppShell({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const router = useRouter()
    const { user, isReady } = useAuth()

    const isPublic = PUBLIC_PATHS.some(
        (path) => pathname === path || pathname.startsWith(`${path}/`)
    )

    useEffect(() => {
        if (!isReady) return

        if (isPublic && user) {
            router.replace("/projetos")
        } else if (!isPublic && !user) {
            router.replace("/login")
        }
    }, [isReady, isPublic, user, router])

    if (!isReady) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
                Carregando...
            </div>
        )
    }

    if (isPublic) {
        return <>{children}</>
    }

    if (!user) return null

    return (
        <div className="flex min-h-screen flex-col gap-2 md:flex-row">
            <SideBar />
            <div className="flex min-w-0 flex-1 flex-col">
                <main className="flex-1">{children}</main>
                <Footer2 />
            </div>
        </div>
    )
}
