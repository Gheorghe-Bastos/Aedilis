import type { Checklist } from "./checklist"
import type { Comment } from "./comment"

export type Card = {
    id: string
    columnId: string
    order: number
    title: string
    description?: string
    labelIds: string[]
    memberIds: string[]
    deadline?: string
    checklists: Checklist[]
    comments: Comment[]
    internalBoardId?: string | null
    createdAt: string
    updatedAt: string
}
