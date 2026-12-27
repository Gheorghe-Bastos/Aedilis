"use client"

import type { Board, Card } from "@/types"
import { CardDescription } from "@/components/cards/card-description"
import { CardLabelPicker } from "@/components/cards/card-label-picker"
import { CardMemberPicker } from "@/components/cards/card-member-picker"
import { CardDeadlineSection } from "@/components/cards/card-deadline-section"
import { CardChecklists } from "@/components/cards/card-checklists"
import { CardComments } from "@/components/cards/card-comments"
import { CardInternalBoard } from "@/components/cards/card-internal-board"
import { useBoards } from "@/lib/boards-context"

export function CardDetail({ card, board }: { card: Card; board: Board }) {
    const { labels, users } = useBoards()

    return (
        <div className="flex flex-col gap-5">
            <header className="flex flex-col gap-1">
                <h2 className="text-xl font-semibold text-foreground">
                    {card.title}
                </h2>
                <p className="text-xs text-muted-foreground">
                    Atualizado em{" "}
                    {new Date(card.updatedAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                    })}
                </p>
            </header>

            <CardDescription card={card} />
            <CardLabelPicker card={card} labels={labels} />
            <CardMemberPicker card={card} users={users} />
            <CardDeadlineSection card={card} />
            <CardChecklists card={card} />
            <CardInternalBoard card={card} board={board} />
            <CardComments card={card} />
        </div>
    )
}
