"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, MoreHorizontal, Plus, Trash } from "lucide-react"
import type { Card, Column as ColumnType, Label as LabelType, User } from "@/types"
import { CardDemo } from "./cardDemo"
import { Button } from "./ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { InputDemo } from "./inputField"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"

export interface ColumnProps {
    column: ColumnType
    labels?: LabelType[]
    users?: User[]
    allColumns?: ColumnType[]
    onRename?: (name: string) => void
    onDelete?: () => void
    onMoveColumn?: (direction: -1 | 1) => void
    onAddCard?: () => void
    onOpenCard?: (card: Card) => void
    onEditCard?: (card: Card) => void
    onDeleteCard?: (card: Card) => void
    onMoveCard?: (card: Card, toColumnId: string) => void
    onReorderCard?: (card: Card, direction: -1 | 1) => void
    className?: string
}

export function Column({
    column,
    labels = [],
    users = [],
    allColumns = [],
    onRename,
    onDelete,
    onMoveColumn,
    onAddCard,
    onOpenCard,
    onEditCard,
    onDeleteCard,
    onMoveCard,
    onReorderCard,
    className,
}: ColumnProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(column.name)

    const sortedCards = [...column.cards].sort((a, b) => a.order - b.order)
    const sortedColumns = [...allColumns].sort((a, b) => a.order - b.order)
    const columnIndex = sortedColumns.findIndex((item) => item.id === column.id)
    const moveTargets = sortedColumns
        .filter((item) => item.id !== column.id)
        .map((item) => ({ id: item.id, name: item.name }))

    function startEditing() {
        setDraft(column.name)
        setIsEditing(true)
    }

    function commit() {
        const trimmed = draft.trim()
        setIsEditing(false)
        if (!trimmed) {
            setDraft(column.name)
            return
        }
        setDraft(trimmed)
        if (trimmed !== column.name) {
            onRename?.(trimmed)
        }
    }

    function cancel() {
        setDraft(column.name)
        setIsEditing(false)
    }

    return (
        <section
            className={cn(
                "flex w-72 shrink-0 flex-col gap-2 rounded-2xl border border-border bg-card px-2.5 py-3",
                className
            )}
        >
            <header className="flex items-center justify-between gap-2 py-0.5 pl-2">
                <div className="flex min-w-0 items-center gap-2">
                    {isEditing ? (
                        <InputDemo
                            placeholder="Digite um nome para a lista"
                            inputType="text"
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            onBlur={commit}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    event.preventDefault()
                                    commit()
                                } else if (event.key === "Escape") {
                                    event.preventDefault()
                                    cancel()
                                }
                            }}
                            autoFocus
                        />
                    ) : (
                        <button
                            type="button"
                            onClick={startEditing}
                            className="cursor-pointer truncate text-left text-sm font-medium text-foreground"
                        >
                            {column.name || "Sem nome"}
                        </button>
                    )}
                    <div className="flex size-4.5 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                        {sortedCards.length}
                    </div>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        aria-label={`Ações da lista ${column.name}`}
                    >
                        <Icon icon={MoreHorizontal} size="xs" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {onMoveColumn && columnIndex > 0 && (
                            <DropdownMenuItem onClick={() => onMoveColumn(-1)}>
                                <Icon icon={ArrowLeft} />
                                Mover para a esquerda
                            </DropdownMenuItem>
                        )}
                        {onMoveColumn && columnIndex < sortedColumns.length - 1 && (
                            <DropdownMenuItem onClick={() => onMoveColumn(1)}>
                                <Icon icon={ArrowRight} />
                                Mover para a direita
                            </DropdownMenuItem>
                        )}
                        {onDelete && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    variant="destructive"
                                    onClick={onDelete}
                                >
                                    <Icon icon={Trash} />
                                    Excluir lista
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </header>

            <div className="flex w-full flex-col gap-2">
                {sortedCards.map((card, cardIndex) => {
                    const cardLabels = card.labelIds
                        .map((id) => labels.find((label) => label.id === id))
                        .filter((label): label is LabelType => Boolean(label))
                    const cardMembers = card.memberIds
                        .map((id) => users.find((user) => user.id === id))
                        .filter((user): user is User => Boolean(user))

                    return (
                        <CardDemo
                            key={card.id}
                            card={card}
                            labels={cardLabels}
                            members={cardMembers}
                            moveTargets={moveTargets}
                            onClick={onOpenCard}
                            onEdit={onEditCard}
                            onDelete={onDeleteCard}
                            onMove={onMoveCard}
                            onReorder={onReorderCard}
                            canMoveUp={cardIndex > 0}
                            canMoveDown={cardIndex < sortedCards.length - 1}
                        />
                    )
                })}
            </div>

            <footer className="flex w-full items-center">
                <Button variant="subtle" className="flex gap-1" onClick={onAddCard}>
                    <Icon icon={Plus} size="sm" />
                    Adicionar Tarefa
                </Button>
            </footer>
        </section>
    )
}
