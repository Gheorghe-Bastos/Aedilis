"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import type { Board } from "@/types"
import { BoardCard } from "@/components/boards/board-card"
import { BoardFormDialog } from "@/components/boards/board-form-dialog"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"
import { useAuth } from "@/lib/auth-context"
import { useBoards } from "@/lib/boards-context"

type BoardDialogState =
    | { mode: "create" }
    | { mode: "edit"; board: Board }

export default function ProjectsPage() {
    const { user } = useAuth()
    const { boards, users, createBoard, updateBoard, deleteBoard } = useBoards()
    const [dialog, setDialog] = useState<BoardDialogState | null>(null)

    const visibleBoards = boards
        .filter((board) => !board.parentCardId)
        .filter(
            (board) =>
                !user ||
                board.ownerId === user.id ||
                board.memberIds.includes(user.id)
        )

    function handleDeleteBoard(board: Board) {
        if (!window.confirm(`Excluir o quadro "${board.name}"?`)) return
        deleteBoard(board.id)
        toast.success("Quadro excluído.")
    }

    return (
        <div className="flex flex-col gap-5 p-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold text-foreground">
                        Meus projetos
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Quadros em que você participa.
                    </p>
                </div>
                <Button onClick={() => setDialog({ mode: "create" })}>
                    <Icon icon={Plus} size="sm" />
                    Novo quadro
                </Button>
            </header>

            {visibleBoards.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-10 text-center">
                    <p className="text-sm font-medium text-foreground">
                        Nenhum quadro por aqui.
                    </p>
                    <p className="max-w-sm text-sm text-muted-foreground">
                        Crie seu primeiro quadro para organizar colunas, cards e
                        tarefas.
                    </p>
                    <Button onClick={() => setDialog({ mode: "create" })}>
                        <Icon icon={Plus} size="sm" />
                        Criar quadro
                    </Button>
                </div>
            ) : (
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {visibleBoards.map((board) => {
                        const members = board.memberIds
                            .map((id) => users.find((member) => member.id === id))
                            .filter((member): member is NonNullable<typeof member> =>
                                Boolean(member)
                            )

                        return (
                            <BoardCard
                                key={board.id}
                                board={board}
                                members={members}
                                onEdit={(target) =>
                                    setDialog({ mode: "edit", board: target })
                                }
                                onDelete={handleDeleteBoard}
                            />
                        )
                    })}
                </section>
            )}

            {dialog?.mode === "create" && (
                <BoardFormDialog
                    title="Novo quadro"
                    description="Dê um nome para o seu novo quadro."
                    submitLabel="Criar quadro"
                    onClose={() => setDialog(null)}
                    onSubmit={(input) => {
                        createBoard(input)
                        toast.success("Quadro criado.")
                    }}
                />
            )}

            {dialog?.mode === "edit" && (
                <BoardFormDialog
                    title="Editar quadro"
                    description="Atualize o nome e a descrição do quadro."
                    initialValue={{
                        name: dialog.board.name,
                        description: dialog.board.description,
                    }}
                    submitLabel="Salvar alterações"
                    onClose={() => setDialog(null)}
                    onSubmit={(input) => {
                        updateBoard(dialog.board.id, input)
                        toast.success("Quadro atualizado.")
                    }}
                />
            )}
        </div>
    )
}
