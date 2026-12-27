"use client"

import { useRouter } from "next/navigation"
import { LogOut, Mail, LayoutGrid } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Icon } from "@/components/icon"
import { useAuth } from "@/lib/auth-context"
import { useBoards } from "@/lib/boards-context"
import { cn } from "@/lib/utils"

export function Profile({ className }: { className?: string }) {
    const router = useRouter()
    const { user, logout } = useAuth()

    if (!user) return null

    function handleLogout() {
        logout()
        toast.success("Você saiu da sua conta.")
        router.replace("/login")
    }

    return (
        <div className={cn("flex items-center gap-2 px-2 py-2", className)}>
            <Avatar size="sm">
                <AvatarFallback className="text-[0.6rem]">
                    {user.initials}
                </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-xs font-medium text-sidebar-foreground">
                    {user.name}
                </p>
                <p className="truncate text-[0.65rem] text-muted-foreground">
                    {user.email}
                </p>
            </div>
            <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Sair da conta"
                onClick={handleLogout}
            >
                <Icon icon={LogOut} size="xs" />
            </Button>
        </div>
    )
}

export function ProfileDetails() {
    const router = useRouter()
    const { user, logout } = useAuth()
    const { boards } = useBoards()

    if (!user) return null

    const visibleBoards = boards.filter(
        (board) =>
            !board.parentCardId &&
            (board.ownerId === user.id || board.memberIds.includes(user.id))
    )
    const ownedBoards = visibleBoards.filter((board) => board.ownerId === user.id)
    const sharedBoards = visibleBoards.filter((board) => board.ownerId !== user.id)

    function handleLogout() {
        logout()
        toast.success("Você saiu da sua conta.")
        router.replace("/login")
    }

    return (
        <div className="flex max-w-2xl flex-col gap-4">
            <Card className="p-5">
                <div className="flex flex-wrap items-center gap-4">
                    <Avatar size="lg">
                        <AvatarFallback>{user.initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <CardHeader className="p-0">
                            <CardTitle className="text-lg font-semibold">
                                {user.name}
                            </CardTitle>
                        </CardHeader>
                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Icon icon={Mail} size="xs" />
                            {user.email}
                        </p>
                    </div>
                    <Button variant="outline" onClick={handleLogout}>
                        <Icon icon={LogOut} size="sm" />
                        Sair
                    </Button>
                </div>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Card className="gap-1 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                        Quadros que você criou
                    </p>
                    <p className="text-2xl font-semibold text-foreground">
                        {ownedBoards.length}
                    </p>
                </Card>
                <Card className="gap-1 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Icon icon={LayoutGrid} size="xs" />
                        Quadros compartilhados com você
                    </p>
                    <p className="text-2xl font-semibold text-foreground">
                        {sharedBoards.length}
                    </p>
                </Card>
            </div>
        </div>
    )
}
