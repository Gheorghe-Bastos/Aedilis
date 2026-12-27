"use client"

import { useState, type FormEvent } from "react"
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
import type { BoardInput } from "@/lib/boards-context"

export interface BoardFormDialogProps {
    title: string
    description?: string
    initialValue?: BoardInput
    submitLabel?: string
    onClose: () => void
    onSubmit: (data: BoardInput) => void
}

export function BoardFormDialog({
    title,
    description,
    initialValue,
    submitLabel = "Salvar",
    onClose,
    onSubmit,
}: BoardFormDialogProps) {
    const [name, setName] = useState(initialValue?.name ?? "")
    const [boardDescription, setBoardDescription] = useState(
        initialValue?.description ?? ""
    )
    const [error, setError] = useState<string | null>(null)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = name.trim()

        if (!trimmed) {
            setError("Informe um nome para o quadro.")
            return
        }

        onSubmit({ name: trimmed, description: boardDescription })
        onClose()
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose()
            }}
        >
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate>
                    <FieldGroup className="gap-4">
                        <Field>
                            <FieldLabel htmlFor="board-name">Nome</FieldLabel>
                            <Input
                                id="board-name"
                                type="text"
                                placeholder="Ex.: Planejamento do Produto"
                                value={name}
                                onChange={(event) => {
                                    setName(event.target.value)
                                    if (error) setError(null)
                                }}
                                autoFocus
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="board-description">
                                Descrição
                            </FieldLabel>
                            <Textarea
                                id="board-description"
                                placeholder="Opcional: descreva o objetivo do quadro"
                                value={boardDescription}
                                onChange={(event) =>
                                    setBoardDescription(event.target.value)
                                }
                            />
                        </Field>

                        {error && (
                            <p role="alert" className="text-sm text-destructive">
                                {error}
                            </p>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose}>
                                Cancelar
                            </Button>
                            <Button type="submit">{submitLabel}</Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    )
}
