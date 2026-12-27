"use client"

import { useState } from "react"
import { AlignLeft, Pencil, Plus, Trash } from "lucide-react"
import type { Card } from "@/types"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"

export function CardDescription({ card }: { card: Card }) {
    const { updateCard } = useBoards()
    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(card.description ?? "")

    function startEditing() {
        setDraft(card.description ?? "")
        setIsEditing(true)
    }

    function finishEditing() {
        setIsEditing(false)
    }

    function save() {
        updateCard(card.id, { description: draft.trim() || undefined })
        setIsEditing(false)
    }

    function remove() {
        updateCard(card.id, { description: undefined })
        setDraft("")
    }

    return (
        <DetailSection
            icon={AlignLeft}
            title="Descrição"
            action={
                !isEditing && card.description ? (
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Editar descrição"
                            onClick={startEditing}
                        >
                            <Icon icon={Pencil} size="xs" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Remover descrição"
                            onClick={remove}
                        >
                            <Icon icon={Trash} size="xs" />
                        </Button>
                    </div>
                ) : null
            }
        >
            {isEditing ? (
                <div className="flex flex-col gap-2">
                    <Textarea
                        value={draft}
                        placeholder="Descreva os detalhes do card..."
                        onChange={(event) => setDraft(event.target.value)}
                        autoFocus
                    />
                    <div className="flex items-center gap-1">
                        <Button size="sm" onClick={save}>
                            Salvar
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={finishEditing}
                        >
                            Cancelar
                        </Button>
                    </div>
                </div>
            ) : card.description ? (
                <p className="whitespace-pre-wrap text-sm text-foreground">
                    {card.description}
                </p>
            ) : (
                <Button
                    variant="secondary"
                    size="sm"
                    className="w-fit gap-1"
                    onClick={startEditing}
                >
                    <Icon icon={Plus} size="xs" />
                    Adicionar descrição
                </Button>
            )}
        </DetailSection>
    )
}
