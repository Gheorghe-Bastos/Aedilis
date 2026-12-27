"use client"

import { useState, type FormEvent } from "react"
import { ChartColumnBig, LayoutDashboard, Pencil, Trash } from "lucide-react"
import type { Board, Card, Label as LabelType, User } from "@/types"
import { Column } from "./column"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Icon } from "@/components/icon"
import { BoardFormDialog } from "@/components/boards/board-form-dialog"
import type { BoardInput } from "@/lib/boards-context"
import { cn } from "@/lib/utils"

export interface FrameProps {
    board: Board
    labels?: LabelType[]
    users?: User[]
    onUpdateBoard?: (input: BoardInput) => void
    onDeleteBoard?: () => void
    onAddColumn?: (name: string) => void
    onRenameColumn?: (columnId: string, name: string) => void
    onDeleteColumn?: (columnId: string) => void
    onMoveColumn?: (columnId: string, direction: -1 | 1) => void
    onAddCard?: (columnId: string) => void
    onOpenCard?: (card: Card) => void
    onEditCard?: (card: Card) => void
    onDeleteCard?: (card: Card) => void
    onMoveCard?: (card: Card, toColumnId: string) => void
    onReorderCard?: (card: Card, direction: -1 | 1) => void
    className?: string
}

export function Frame({
    board,
    labels = [],
    users = [],
    onUpdateBoard,
    onDeleteBoard,
    onAddColumn,
    onRenameColumn,
    onDeleteColumn,
    onMoveColumn,
    onAddCard,
    onOpenCard,
    onEditCard,
    onDeleteCard,
    onMoveCard,
    onReorderCard,
    className,
}: FrameProps) {
    const [isEditingBoard, setIsEditingBoard] = useState(false)
    const [isAddingColumn, setIsAddingColumn] = useState(false)
    const [newColumnName, setNewColumnName] = useState("")

    const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order)
    const totalCards = sortedColumns.reduce(
        (total, column) => total + column.cards.length,
        0
    )

    function handleAddColumn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = newColumnName.trim()
        if (!trimmed) return
        onAddColumn?.(trimmed)
        setNewColumnName("")
        setIsAddingColumn(false)
    }

    function handleDeleteBoard() {
        if (!onDeleteBoard) return
        if (window.confirm(`Excluir o quadro "${board.name}"?`)) {
            onDeleteBoard()
        }
    }

    return (
        <section className={cn("flex flex-col gap-4 p-5", className)}>
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold text-foreground">
                            {board.name}
                        </h1>
                        {board.parentCardId && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                <Icon icon={LayoutDashboard} size="xs" />
                                Quadro interno
                            </span>
                        )}
                    </div>
                    {board.description && (
                        <p className="text-sm text-muted-foreground">
                            {board.description}
                        </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        {sortedColumns.length}{" "}
                        {sortedColumns.length === 1 ? "lista" : "listas"} ·{" "}
                        {totalCards} {totalCards === 1 ? "tarefa" : "tarefas"}
                    </p>
                </div>

                <div className="flex items-center gap-1">
                    {onUpdateBoard && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Editar quadro"
                            onClick={() => setIsEditingBoard(true)}
                        >
                            <Icon icon={Pencil} size="sm" />
                        </Button>
                    )}
                    {onDeleteBoard && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Excluir quadro"
                            onClick={handleDeleteBoard}
                        >
                            <Icon icon={Trash} size="sm" className="text-muted-foreground" />
                        </Button>
                    )}
                </div>
            </header>

            <div className="flex items-start gap-4 overflow-x-auto pb-3">
                {sortedColumns.map((column) => (
                    <Column
                        key={column.id}
                        column={column}
                        labels={labels}
                        users={users}
                        allColumns={sortedColumns}
                        onRename={(name) => onRenameColumn?.(column.id, name)}
                        onDelete={() => onDeleteColumn?.(column.id)}
                        onMoveColumn={(direction) => onMoveColumn?.(column.id, direction)}
                        onAddCard={() => onAddCard?.(column.id)}
                        onOpenCard={onOpenCard}
                        onEditCard={onEditCard}
                        onDeleteCard={onDeleteCard}
                        onMoveCard={onMoveCard}
                        onReorderCard={onReorderCard}
                    />
                ))}

                {isAddingColumn ? (
                    <form
                        onSubmit={handleAddColumn}
                        className="flex w-72 shrink-0 flex-col gap-2 rounded-2xl border border-border bg-card p-3"
                    >
                        <Input
                            placeholder="Nome da lista"
                            value={newColumnName}
                            onChange={(event) => setNewColumnName(event.target.value)}
                            autoFocus
                        />
                        <div className="flex items-center gap-1">
                            <Button type="submit" size="sm">
                                Adicionar lista
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setNewColumnName("")
                                    setIsAddingColumn(false)
                                }}
                            >
                                Cancelar
                            </Button>
                        </div>
                    </form>
                ) : (
                    <Button
                        variant="secondary"
                        size="lg"
                        className="shrink-0"
                        onClick={() => {
                            setNewColumnName("")
                            setIsAddingColumn(true)
                        }}
                    >
                        <Icon icon={ChartColumnBig} size="sm" />
                        <span>Adicionar Lista</span>
                    </Button>
                )}
            </div>

            {isEditingBoard && onUpdateBoard && (
                <BoardFormDialog
                    title="Editar quadro"
                    description="Atualize o nome e a descrição do quadro."
                    initialValue={{ name: board.name, description: board.description }}
                    submitLabel="Salvar alterações"
                    onClose={() => setIsEditingBoard(false)}
                    onSubmit={(input) => onUpdateBoard(input)}
                />
            )}

        </section>
    )
}
