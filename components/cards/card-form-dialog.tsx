"use client"

import { useState, type FormEvent } from "react"
import { format } from "date-fns"
import type { Card, Label, User } from "@/types"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { CardInput } from "@/lib/boards-context"
import { cn } from "@/lib/utils"

export interface CardFormDialogProps {
    title: string
    description?: string
    initialCard?: Card
    labels: Label[]
    users: User[]
    onClose: () => void
    onSubmit: (data: CardInput) => void
}

function toDateInputValue(deadline?: string) {
    if (!deadline) return ""
    const date = new Date(deadline)
    if (Number.isNaN(date.getTime())) return ""
    return format(date, "yyyy-MM-dd")
}

export function CardFormDialog({
    title,
    description,
    initialCard,
    labels,
    users,
    onClose,
    onSubmit,
}: CardFormDialogProps) {
    const [cardTitle, setCardTitle] = useState(initialCard?.title ?? "")
    const [cardDescription, setCardDescription] = useState(
        initialCard?.description ?? ""
    )
    const [deadline, setDeadline] = useState(
        toDateInputValue(initialCard?.deadline)
    )
    const [labelIds, setLabelIds] = useState<string[]>(
        initialCard?.labelIds ?? []
    )
    const [memberIds, setMemberIds] = useState<string[]>(
        initialCard?.memberIds ?? []
    )
    const [error, setError] = useState<string | null>(null)

    function toggleLabel(labelId: string) {
        setLabelIds((current) =>
            current.includes(labelId)
                ? current.filter((id) => id !== labelId)
                : [...current, labelId]
        )
    }

    function toggleMember(memberId: string) {
        setMemberIds((current) =>
            current.includes(memberId)
                ? current.filter((id) => id !== memberId)
                : [...current, memberId]
        )
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = cardTitle.trim()

        if (!trimmed) {
            setError("Informe um título para o card.")
            return
        }

        onSubmit({
            title: trimmed,
            description: cardDescription,
            deadline: deadline
                ? new Date(`${deadline}T12:00:00`).toISOString()
                : undefined,
            labelIds,
            memberIds,
        })
        onClose()
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate>
                    <FieldGroup className="gap-4">
                        <Field>
                            <FieldLabel htmlFor="card-title">Título</FieldLabel>
                            <Input
                                id="card-title"
                                type="text"
                                placeholder="Ex.: Refatorar autenticação"
                                value={cardTitle}
                                onChange={(event) => {
                                    setCardTitle(event.target.value)
                                    if (error) setError(null)
                                }}
                                autoFocus
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="card-description">Descrição</FieldLabel>
                            <Textarea
                                id="card-description"
                                placeholder="Detalhe o que precisa ser feito"
                                value={cardDescription}
                                onChange={(event) =>
                                    setCardDescription(event.target.value)
                                }
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="card-deadline">Prazo</FieldLabel>
                            <Input
                                id="card-deadline"
                                type="date"
                                value={deadline}
                                onChange={(event) => setDeadline(event.target.value)}
                            />
                        </Field>

                        {labels.length > 0 && (
                            <Field>
                                <FieldLabel>Etiquetas</FieldLabel>
                                <div className="flex flex-wrap gap-2">
                                    {labels.map((label) => {
                                        const selected = labelIds.includes(label.id)
                                        return (
                                            <button
                                                key={label.id}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => toggleLabel(label.id)}
                                                className={cn(
                                                    "rounded-md px-2 py-1 text-xs font-semibold transition-opacity",
                                                    label.color,
                                                    selected
                                                        ? "opacity-100 ring-2 ring-ring ring-offset-2 ring-offset-background"
                                                        : "opacity-55 hover:opacity-80"
                                                )}
                                            >
                                                {label.name}
                                            </button>
                                        )
                                    })}
                                </div>
                            </Field>
                        )}

                        {users.length > 0 && (
                            <Field>
                                <FieldLabel>Membros</FieldLabel>
                                <div className="flex flex-wrap gap-2">
                                    {users.map((member) => {
                                        const selected = memberIds.includes(member.id)
                                        return (
                                            <button
                                                key={member.id}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => toggleMember(member.id)}
                                                className={cn(
                                                    "flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs transition-colors",
                                                    selected
                                                        ? "border-primary bg-primary/10 text-foreground"
                                                        : "border-border text-muted-foreground hover:bg-muted"
                                                )}
                                            >
                                                <Avatar size="sm" className="size-5">
                                                    <AvatarFallback className="text-[0.55rem]">
                                                        {member.initials}
                                                    </AvatarFallback>
                                                </Avatar>
                                                {member.name}
                                            </button>
                                        )
                                    })}
                                </div>
                            </Field>
                        )}

                        {error && (
                            <p role="alert" className="text-sm text-destructive">
                                {error}
                            </p>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancelar
                            </Button>
                            <Button type="submit">Salvar card</Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    )
}
