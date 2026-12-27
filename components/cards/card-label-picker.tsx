"use client"

import { useState, type FormEvent } from "react"
import { Check, Plus, Tags } from "lucide-react"
import type { Card, Label } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label as LabelChip } from "@/components/label"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"
import { cn } from "@/lib/utils"

export const LABEL_COLORS = [
    { name: "Vermelho", value: "bg-red-500 text-white" },
    { name: "Laranja", value: "bg-orange-500 text-white" },
    { name: "Amarelo", value: "bg-amber-400 text-amber-950" },
    { name: "Verde", value: "bg-emerald-500 text-white" },
    { name: "Azul", value: "bg-blue-500 text-white" },
    { name: "Roxo", value: "bg-violet-500 text-white" },
    { name: "Rosa", value: "bg-pink-500 text-white" },
    { name: "Cinza", value: "bg-muted text-muted-foreground" },
]

export function CardLabelPicker({
    card,
    labels,
}: {
    card: Card
    labels: Label[]
}) {
    const { createLabel, toggleCardLabel } = useBoards()
    const [isCreating, setIsCreating] = useState(false)
    const [name, setName] = useState("")
    const [color, setColor] = useState(LABEL_COLORS[0].value)

    function handleCreate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = name.trim()
        if (!trimmed) return

        const labelId = createLabel({ name: trimmed, color })
        toggleCardLabel(card.id, labelId)
        setName("")
        setColor(LABEL_COLORS[0].value)
        setIsCreating(false)
    }

    return (
        <DetailSection
            icon={Tags}
            title="Etiquetas"
            action={
                !isCreating ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsCreating(true)}
                    >
                        <Icon icon={Plus} size="xs" />
                        Nova etiqueta
                    </Button>
                ) : null
            }
        >
            {labels.length === 0 && !isCreating && (
                <p className="text-sm text-muted-foreground">
                    Nenhuma etiqueta criada ainda.
                </p>
            )}

            {labels.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {labels.map((label) => {
                        const selected = card.labelIds.includes(label.id)
                        return (
                            <button
                                key={label.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => toggleCardLabel(card.id, label.id)}
                                className={cn(
                                    "inline-flex items-center gap-1 rounded-md transition-all",
                                    selected
                                        ? "ring-2 ring-ring ring-offset-2 ring-offset-background"
                                        : "opacity-55 hover:opacity-90"
                                )}
                            >
                                <LabelChip
                                    contentLabel={label.name}
                                    colorLabel={label.color}
                                />
                                {selected && (
                                    <Icon
                                        icon={Check}
                                        size="xs"
                                        className="text-foreground"
                                    />
                                )}
                            </button>
                        )
                    })}
                </div>
            )}

            {isCreating && (
                <form
                    onSubmit={handleCreate}
                    className="flex flex-col gap-2 rounded-xl border border-border p-3"
                >
                    <Input
                        placeholder="Nome da etiqueta"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoFocus
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                        {LABEL_COLORS.map((option) => (
                            <button
                                key={option.name}
                                type="button"
                                aria-label={`Cor ${option.name}`}
                                title={option.name}
                                onClick={() => setColor(option.value)}
                                className={cn(
                                    "size-5 rounded-full border border-border transition-transform",
                                    option.value,
                                    color === option.value &&
                                        "scale-110 ring-2 ring-ring ring-offset-1 ring-offset-background"
                                )}
                            />
                        ))}
                    </div>
                    <div className="flex items-center gap-1">
                        <Button type="submit" size="sm">
                            Criar e associar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                                setIsCreating(false)
                                setName("")
                            }}
                        >
                            Cancelar
                        </Button>
                    </div>
                </form>
            )}
        </DetailSection>
    )
}
