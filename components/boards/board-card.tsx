"use client"

import { useRouter } from "next/navigation"
import { LayoutDashboard, MoreHorizontal, Pencil, Trash } from "lucide-react"
import type { Board, User } from "@/types"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"

export interface BoardCardProps {
    board: Board
    members?: User[]
    onEdit?: (board: Board) => void
    onDelete?: (board: Board) => void
    className?: string
}

export function BoardCard({
    board,
    members = [],
    onEdit,
    onDelete,
    className,
}: BoardCardProps) {
    const router = useRouter()
    const totalCards = board.columns.reduce(
        (total, column) => total + column.cards.length,
        0
    )

    return (
        <Card
            role="link"
            tabIndex={0}
            className={cn(
                "cursor-pointer gap-3 p-4 transition-colors hover:bg-muted/40",
                className
            )}
            onClick={() => router.push(`/quadros/${board.id}`)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    router.push(`/quadros/${board.id}`)
                }
            }}
        >
            <div className="flex items-start justify-between gap-2">
                <CardHeader className="p-0">
                    <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-semibold">
                            {board.name}
                        </CardTitle>
                        {board.parentCardId && (
                            <Icon
                                icon={LayoutDashboard}
                                size="xs"
                                className="text-muted-foreground"
                            />
                        )}
                    </div>
                    <p className="line-clamp-2 min-h-8 text-sm text-muted-foreground">
                        {board.description || "Sem descrição"}
                    </p>
                </CardHeader>

                {(onEdit || onDelete) && (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label={`Ações do quadro ${board.name}`}
                            onClick={(event) => event.stopPropagation()}
                        >
                            <Icon icon={MoreHorizontal} size="xs" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            onClick={(event) => event.stopPropagation()}
                        >
                            {onEdit && (
                                <DropdownMenuItem onClick={() => onEdit(board)}>
                                    <Icon icon={Pencil} />
                                    Editar quadro
                                </DropdownMenuItem>
                            )}
                            {onDelete && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() => onDelete(board)}
                                    >
                                        <Icon icon={Trash} />
                                        Excluir quadro
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>

            <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                    {board.columns.length}{" "}
                    {board.columns.length === 1 ? "lista" : "listas"} · {totalCards}{" "}
                    {totalCards === 1 ? "tarefa" : "tarefas"}
                </p>

                {members.length > 0 && (
                    <AvatarGroup>
                        {members.slice(0, 4).map((member) => (
                            <Avatar key={member.id} size="sm" title={member.name}>
                                <AvatarFallback className="text-[0.6rem]">
                                    {member.initials}
                                </AvatarFallback>
                            </Avatar>
                        ))}
                    </AvatarGroup>
                )}
            </div>
        </Card>
    )
}
