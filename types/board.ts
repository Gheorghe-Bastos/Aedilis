import type { Column } from "./column"

export type Board = {
    id: string
    name: string
    description?: string
    ownerId: string
    memberIds: string[]
    parentCardId?: string | null
    columns: Column[]
    createdAt: string
    updatedAt: string
}
