"use client"

import { differenceInCalendarDays, format, isBefore, startOfDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
    CalendarClock,
    CheckSquare,
    LayoutDashboard,
    MessageSquare,
    MoreHorizontal,
    Pencil,
    Text,
    Trash,
} from "lucide-react"
import type { Card as CardType, Label as LabelType, User } from "@/types"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Label } from "@/components/label"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"

export interface CardDemoProps {
    card: CardType
    labels?: LabelType[]
    members?: User[]
    moveTargets?: { id: string; name: string }[]
    onClick?: (card: CardType) => void
    onEdit?: (card: CardType) => void
    onDelete?: (card: CardType) => void
    onMove?: (card: CardType, toColumnId: string) => void
    className?: string
}

function getDueDateInfo(deadline: string) {
    const due = startOfDay(new Date(deadline))
    const today = startOfDay(new Date())
    const days = differenceInCalendarDays(due, today)

    if (isBefore(due, today)) {
        return {
            label: format(due, "dd MMM", { locale: ptBR }),
            className: "text-destructive",
        }
    }

    if (days <= 3) {
        return {
            label: format(due, "dd MMM", { locale: ptBR }),
            className: "text-amber-600 dark:text-amber-400",
        }
    }

    return {
        label: format(due, "dd MMM", { locale: ptBR }),
        className: "text-muted-foreground",
    }
}

export function CardDemo({
    card,
    labels = [],
    members = [],
    moveTargets = [],
    onClick,
    onEdit,
    onDelete,
    onMove,
    className,
}: CardDemoProps) {
    const allItems = card.checklists.flatMap((checklist) => checklist.items)
    const completedItems = allItems.filter((item) => item.done).length
    const hasChecklist = allItems.length > 0
    const dueDate = card.deadline ? getDueDateInfo(card.deadline) : null
    const hasActions = Boolean(onEdit || onDelete || (onMove && moveTargets.length > 0))

    return (
        <Card
            role="button"
            tabIndex={0}
            className={cn(
                "flex w-full cursor-pointer flex-col gap-2 px-3 py-2.5 transition-colors hover:bg-muted/50",
                className
            )}
            onClick={() => onClick?.(card)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    onClick?.(card)
                }
            }}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                    {labels.map((label) => (
                        <Label
                            key={label.id}
                            contentLabel={label.name}
                            colorLabel={label.color}
                        />
                    ))}
                </div>

                {hasActions && (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label="Ações do card"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <Icon icon={MoreHorizontal} size="xs" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            onClick={(event) => event.stopPropagation()}
                        >
                            {onEdit && (
                                <DropdownMenuItem onClick={() => onEdit(card)}>
                                    <Icon icon={Pencil} />
                                    Editar card
                                </DropdownMenuItem>
                            )}
                            {onMove && moveTargets.length > 0 && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel>Mover para</DropdownMenuLabel>
                                    {moveTargets.map((target) => (
                                        <DropdownMenuItem
                                            key={target.id}
                                            onClick={() => onMove(card, target.id)}
                                        >
                                            {target.name}
                                        </DropdownMenuItem>
                                    ))}
                                </>
                            )}
                            {onDelete && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() => onDelete(card)}
                                    >
                                        <Icon icon={Trash} />
                                        Excluir card
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>

            <CardHeader className="p-0">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            </CardHeader>

            {card.description && (
                <p className="line-clamp-2 text-xs text-muted-foreground">
                    {card.description}
                </p>
            )}

            <div className="flex items-end justify-between gap-2">
                <section className="flex flex-wrap items-center gap-2.5">
                    {dueDate && (
                        <div className={cn("flex items-center gap-1", dueDate.className)}>
                            <Icon icon={CalendarClock} className="size-3.5" />
                            <span className="text-xs font-medium">{dueDate.label}</span>
                        </div>
                    )}

                    {card.description && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                            <Icon icon={Text} className="size-3.5" />
                        </div>
                    )}

                    {hasChecklist && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                            <Icon icon={CheckSquare} className="size-3.5" />
                            <span className="text-xs">
                                {completedItems}/{allItems.length}
                            </span>
                        </div>
                    )}

                    {card.comments.length > 0 && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                            <Icon icon={MessageSquare} className="size-3.5" />
                            <span className="text-xs">{card.comments.length}</span>
                        </div>
                    )}

                    {card.internalBoardId && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                            <Icon icon={LayoutDashboard} className="size-3.5" />
                        </div>
                    )}
                </section>

                {members.length > 0 && (
                    <AvatarGroup>
                        {members.slice(0, 3).map((member) => (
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
