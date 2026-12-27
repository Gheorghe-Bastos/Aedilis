"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import type { Card } from "@/types"
import { Frame } from "@/components/frame"
import { CardDetail } from "@/components/cardDetails"
import { CardFormDialog } from "@/components/cards/card-form-dialog"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Icon } from "@/components/icon"
import { useBoards } from "@/lib/boards-context"

type CardDialogState =
    | { mode: "create"; columnId: string }
    | { mode: "edit"; card: Card }

export function BoardView({ boardId }: { boardId: string }) {
    const router = useRouter()
    const {
        boards,
        labels,
        users,
        getBoard,
        updateBoard,
        deleteBoard,
        addColumn,
        renameColumn,
        deleteColumn,
        moveColumn,
        addCard,
        updateCard,
        deleteCard,
        moveCard,
    } = useBoards()

    const [cardDialog, setCardDialog] = useState<CardDialogState | null>(null)
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null)

    const board = getBoard(boardId)

    if (!board) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
                <h1 className="text-lg font-semibold">Quadro não encontrado</h1>
                <p className="text-sm text-muted-foreground">
                    O quadro que você tentou acessar não existe ou foi removido.
                </p>
                <Button render={<Link href="/projetos" />} variant="outline">
                    Voltar para projetos
                </Button>
            </div>
        )
    }

    const parentBoard = board.parentCardId
        ? boards.find((item) =>
            item.columns.some((column) =>
                column.cards.some((card) => card.id === board.parentCardId)
            )
        )
        : null

    const selectedCard = selectedCardId
        ? board.columns
            .flatMap((column) => column.cards)
            .find((card) => card.id === selectedCardId) ?? null
        : null

    function handleDeleteCard(card: Card) {
        if (!window.confirm(`Excluir o card "${card.title}"?`)) return
        deleteCard(card.id)
        if (selectedCardId === card.id) setSelectedCardId(null)
        toast.success("Card excluído.")
    }

    return (
        <div className="flex flex-col gap-3">
            {parentBoard && (
                <div className="px-5 pt-4">
                    <Button render={<Link href={`/quadros/${parentBoard.id}`} />} variant="ghost" size="sm">
                        <Icon icon={ArrowLeft} size="sm" />
                        Voltar para {parentBoard.name}
                    </Button>
                </div>
            )}

            <Frame
                board={board}
                labels={labels}
                users={users}
                onUpdateBoard={(input) => {
                    updateBoard(board.id, input)
                    toast.success("Quadro atualizado.")
                }}
                onDeleteBoard={() => {
                    deleteBoard(board.id)
                    toast.success("Quadro excluído.")
                    router.push("/projetos")
                }}
                onAddColumn={(name) => {
                    addColumn(board.id, name)
                    toast.success("Lista adicionada.")
                }}
                onRenameColumn={(columnId, name) =>
                    renameColumn(board.id, columnId, name)
                }
                onDeleteColumn={(columnId) => {
                    if (!window.confirm("Excluir esta lista e todos os seus cards?")) {
                        return
                    }
                    deleteColumn(board.id, columnId)
                    toast.success("Lista excluída.")
                }}
                onMoveColumn={(columnId, direction) =>
                    moveColumn(board.id, columnId, direction)
                }
                onAddCard={(columnId) => setCardDialog({ mode: "create", columnId })}
                onOpenCard={(card) => setSelectedCardId(card.id)}
                onEditCard={(card) => setCardDialog({ mode: "edit", card })}
                onDeleteCard={handleDeleteCard}
                onMoveCard={(card, toColumnId) => {
                    moveCard(card.id, toColumnId)
                    toast.success("Card movido.")
                }}
                onReorderCard={(card, direction) => {
                    const column = board.columns.find(
                        (item) => item.id === card.columnId
                    )
                    if (!column) return
                    const sortedCards = [...column.cards].sort(
                        (a, b) => a.order - b.order
                    )
                    const index = sortedCards.findIndex(
                        (item) => item.id === card.id
                    )
                    const targetIndex = index + direction
                    if (
                        index === -1 ||
                        targetIndex < 0 ||
                        targetIndex >= sortedCards.length
                    ) {
                        return
                    }
                    moveCard(card.id, card.columnId, targetIndex)
                }}
            />

            {cardDialog?.mode === "create" && (
                <CardFormDialog
                    title="Novo card"
                    description="Adicione as informações iniciais do card."
                    labels={labels}
                    users={users}
                    onClose={() => setCardDialog(null)}
                    onSubmit={(input) => {
                        addCard(board.id, cardDialog.columnId, input)
                        toast.success("Card criado.")
                    }}
                />
            )}

            {cardDialog?.mode === "edit" && (
                <CardFormDialog
                    title="Editar card"
                    description="Atualize os dados do card."
                    initialCard={cardDialog.card}
                    labels={labels}
                    users={users}
                    onClose={() => setCardDialog(null)}
                    onSubmit={(input) => {
                        updateCard(cardDialog.card.id, input)
                        toast.success("Card atualizado.")
                    }}
                />
            )}

            <Sheet
                open={Boolean(selectedCard)}
                onOpenChange={(open) => {
                    if (!open) setSelectedCardId(null)
                }}
            >
                <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
                    {selectedCard && (
                        <>
                            <SheetHeader>
                                <SheetTitle>Detalhes do card</SheetTitle>
                            </SheetHeader>
                            <div className="px-6 pb-6">
                                <CardDetail card={selectedCard} board={board} />
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    )
}
