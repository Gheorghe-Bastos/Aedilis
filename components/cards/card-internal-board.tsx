"use client"

import Link from "next/link"
import { ArrowUpRight, LayoutDashboard, Lock, Plus } from "lucide-react"
import { toast } from "sonner"
import type { Board, Card } from "@/types"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"

export function CardInternalBoard({
    card,
    board,
}: {
    card: Card
    board: Board
}) {
    const { getBoard, createInternalBoard } = useBoards()
    const internalBoard = card.internalBoardId
        ? getBoard(card.internalBoardId)
        : undefined
    const isInsideInternalBoard = Boolean(board.parentCardId)

    function handleCreate() {
        const boardId = createInternalBoard(card.id)
        if (!boardId) {
            toast.error("Não foi possível criar o quadro interno.")
            return
        }
        toast.success("Quadro interno criado.")
    }

    return (
        <DetailSection icon={LayoutDashboard} title="Quadro interno">
            {internalBoard ? (
                <div className="flex flex-col gap-2 rounded-xl border border-border p-3">
                    <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-foreground">
                            {internalBoard.name}
                        </span>
                        {internalBoard.description && (
                            <span className="text-xs text-muted-foreground">
                                {internalBoard.description}
                            </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                            {internalBoard.columns.length}{" "}
                            {internalBoard.columns.length === 1
                                ? "lista"
                                : "listas"}{" "}
                            ·{" "}
                            {internalBoard.columns.reduce(
                                (total, column) => total + column.cards.length,
                                0
                            )}{" "}
                            tarefas
                        </span>
                    </div>
                    <Button
                        size="sm"
                        className="w-fit"
                        render={<Link href={`/quadros/${internalBoard.id}`} />}
                    >
                        Abrir quadro interno
                        <Icon icon={ArrowUpRight} size="xs" />
                    </Button>
                </div>
            ) : isInsideInternalBoard ? (
                <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                    <Icon icon={Lock} size="sm" className="mt-0.5 shrink-0" />
                    <p>
                        Cards de quadros internos não podem conter outro quadro
                        interno.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-border p-3">
                    <p className="text-sm text-muted-foreground">
                        Crie um quadro vinculado a este card para organizar
                        tarefas relacionadas em outro nível.
                    </p>
                    <Button size="sm" onClick={handleCreate}>
                        <Icon icon={Plus} size="xs" />
                        Criar quadro interno
                    </Button>
                </div>
            )}
        </DetailSection>
    )
}
