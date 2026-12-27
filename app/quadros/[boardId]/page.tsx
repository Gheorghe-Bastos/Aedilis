import { Suspense } from "react"
import { BoardView } from "@/components/boards/board-view"

export default function BoardPage({
    params,
}: {
    params: Promise<{ boardId: string }>
}) {
    return (
        <Suspense
            fallback={
                <div className="p-5 text-sm text-muted-foreground">
                    Carregando quadro...
                </div>
            }
        >
            <BoardPageContent params={params} />
        </Suspense>
    )
}

async function BoardPageContent({
    params,
}: {
    params: Promise<{ boardId: string }>
}) {
    const { boardId } = await params
    return <BoardView boardId={boardId} />
}
