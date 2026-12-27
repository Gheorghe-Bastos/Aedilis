"use client"

import { useState, type FormEvent } from "react"
import { Check, ListChecks, Plus, Trash, X } from "lucide-react"
import type { Card, Checklist, ChecklistItem } from "@/types"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"
import { cn } from "@/lib/utils"

function ChecklistItemRow({
    cardId,
    checklistId,
    item,
}: {
    cardId: string
    checklistId: string
    item: ChecklistItem
}) {
    const {
        toggleChecklistItem,
        updateChecklistItem,
        deleteChecklistItem,
    } = useBoards()
    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(item.text)

    function startEditing() {
        setDraft(item.text)
        setIsEditing(true)
    }

    function commit() {
        const trimmed = draft.trim()
        if (trimmed && trimmed !== item.text) {
            updateChecklistItem(cardId, checklistId, item.id, trimmed)
        }
        setIsEditing(false)
    }

    function cancel() {
        setDraft(item.text)
        setIsEditing(false)
    }

    return (
        <div className="group flex items-center gap-2 rounded-md px-1 py-1 hover:bg-muted/50">
            <Checkbox
                checked={item.done}
                onCheckedChange={() =>
                    toggleChecklistItem(cardId, checklistId, item.id)
                }
                aria-label={`Marcar "${item.text}" como concluído`}
            />

            {isEditing ? (
                <div className="flex flex-1 items-center gap-1">
                    <Input
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault()
                                commit()
                            } else if (event.key === "Escape") {
                                event.preventDefault()
                                cancel()
                            }
                        }}
                        className="h-7 text-sm"
                        autoFocus
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Salvar item"
                        onClick={commit}
                    >
                        <Icon icon={Check} size="xs" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Cancelar edição"
                        onClick={cancel}
                    >
                        <Icon icon={X} size="xs" />
                    </Button>
                </div>
            ) : (
                <>
                    <button
                        type="button"
                        className={cn(
                            "flex-1 truncate text-left text-sm text-foreground",
                            item.done && "text-muted-foreground line-through"
                        )}
                        title="Clique para editar"
                        onClick={startEditing}
                    >
                        {item.text}
                    </button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Excluir item "${item.text}"`}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() =>
                            deleteChecklistItem(cardId, checklistId, item.id)
                        }
                    >
                        <Icon icon={Trash} size="xs" />
                    </Button>
                </>
            )}
        </div>
    )
}

function ChecklistCard({
    cardId,
    checklist,
}: {
    cardId: string
    checklist: Checklist
}) {
    const { addChecklistItem, deleteChecklist } = useBoards()
    const [newItem, setNewItem] = useState("")

    const doneCount = checklist.items.filter((item) => item.done).length
    const totalCount = checklist.items.length
    const progress =
        totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

    function handleAddItem(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = newItem.trim()
        if (!trimmed) return
        addChecklistItem(cardId, checklist.id, trimmed)
        setNewItem("")
    }

    return (
        <div className="flex flex-col gap-2 rounded-xl border border-border p-3">
            <div className="flex items-center justify-between gap-2">
                <h4 className="truncate text-sm font-medium text-foreground">
                    {checklist.title}
                </h4>
                <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">
                        {doneCount}/{totalCount}
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Excluir checklist ${checklist.title}`}
                        onClick={() => deleteChecklist(cardId, checklist.id)}
                    >
                        <Icon icon={Trash} size="xs" />
                    </Button>
                </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="flex flex-col gap-0.5">
                {totalCount === 0 ? (
                    <p className="px-1 py-1 text-xs text-muted-foreground">
                        Nenhum item ainda.
                    </p>
                ) : (
                    checklist.items.map((item) => (
                        <ChecklistItemRow
                            key={item.id}
                            cardId={cardId}
                            checklistId={checklist.id}
                            item={item}
                        />
                    ))
                )}
            </div>

            <form onSubmit={handleAddItem} className="flex items-center gap-1.5 pt-1">
                <Input
                    placeholder="Adicionar item..."
                    value={newItem}
                    onChange={(event) => setNewItem(event.target.value)}
                    className="h-8 text-sm"
                />
                <Button
                    type="submit"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Adicionar item"
                    disabled={!newItem.trim()}
                >
                    <Icon icon={Plus} size="xs" />
                </Button>
            </form>
        </div>
    )
}

export function CardChecklists({ card }: { card: Card }) {
    const { addChecklist } = useBoards()
    const [isAdding, setIsAdding] = useState(false)
    const [title, setTitle] = useState("")

    function handleAddChecklist(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = title.trim()
        if (!trimmed) return
        addChecklist(card.id, trimmed)
        setTitle("")
        setIsAdding(false)
    }

    return (
        <DetailSection
            icon={ListChecks}
            title="Checklists"
            action={
                !isAdding ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsAdding(true)}
                    >
                        <Icon icon={Plus} size="xs" />
                        Novo checklist
                    </Button>
                ) : null
            }
        >
            {card.checklists.length === 0 && !isAdding && (
                <p className="text-sm text-muted-foreground">
                    Nenhum checklist criado ainda.
                </p>
            )}

            {card.checklists.map((checklist) => (
                <ChecklistCard
                    key={checklist.id}
                    cardId={card.id}
                    checklist={checklist}
                />
            ))}

            {isAdding && (
                <form
                    onSubmit={handleAddChecklist}
                    className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border p-3"
                >
                    <Input
                        placeholder="Nome do checklist"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        className="h-8 min-w-40 flex-1 text-sm"
                        autoFocus
                    />
                    <Button type="submit" size="sm" disabled={!title.trim()}>
                        Adicionar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            setIsAdding(false)
                            setTitle("")
                        }}
                    >
                        Cancelar
                    </Button>
                </form>
            )}
        </DetailSection>
    )
}
