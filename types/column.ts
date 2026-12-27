import type { Card } from "./card"

export type Column = {
    id: string
    boardId: string
    name: string
    order: number
    cards: Card[]
}
