"use client"

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react"
import type { Board, Card, Label, User } from "@/types"
import { useAuth } from "@/lib/auth-context"
import { mockUsers } from "@/lib/mock-data"

export type BoardInput = {
    name: string
    description?: string
}

export type CardInput = {
    title: string
    description?: string
    deadline?: string
    labelIds?: string[]
    memberIds?: string[]
}

export type CardUpdate = Partial<CardInput>

type BoardsContextValue = {
    boards: Board[]
    labels: Label[]
    users: User[]
    getBoard: (boardId: string) => Board | undefined
    getCard: (cardId: string) => Card | undefined
    createBoard: (input: BoardInput) => string
    updateBoard: (boardId: string, input: BoardInput) => void
    deleteBoard: (boardId: string) => void
    addColumn: (boardId: string, name: string) => string
    renameColumn: (boardId: string, columnId: string, name: string) => void
    deleteColumn: (boardId: string, columnId: string) => void
    moveColumn: (boardId: string, columnId: string, direction: -1 | 1) => void
    addCard: (boardId: string, columnId: string, input: CardInput) => string
    updateCard: (cardId: string, input: CardUpdate) => void
    deleteCard: (cardId: string) => void
    moveCard: (cardId: string, toColumnId: string, toIndex?: number) => void
    createLabel: (input: { name: string; color: string }) => string
    updateLabel: (labelId: string, input: { name: string; color: string }) => void
    deleteLabel: (labelId: string) => void
    toggleCardLabel: (cardId: string, labelId: string) => void
    toggleCardMember: (cardId: string, userId: string) => void
    addChecklist: (cardId: string, title: string) => void
    deleteChecklist: (cardId: string, checklistId: string) => void
    addChecklistItem: (cardId: string, checklistId: string, text: string) => void
    updateChecklistItem: (
        cardId: string,
        checklistId: string,
        itemId: string,
        text: string
    ) => void
    toggleChecklistItem: (cardId: string, checklistId: string, itemId: string) => void
    deleteChecklistItem: (cardId: string, checklistId: string, itemId: string) => void
    addComment: (cardId: string, text: string) => void
    createInternalBoard: (cardId: string) => string | null
}

const BoardsContext = createContext<BoardsContextValue | null>(null)

function createId(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function nowIso() {
    return new Date().toISOString()
}

function findBoardWithCard(boards: Board[], cardId: string) {
    for (const board of boards) {
        for (const column of board.columns) {
            const card = column.cards.find((item) => item.id === cardId)
            if (card) return { board, column, card }
        }
    }
    return null
}

function updateCardInBoards(
    boards: Board[],
    cardId: string,
    updater: (card: Card) => Card
): Board[] {
    return boards.map((board) => {
        let boardChanged = false

        const columns = board.columns.map((column) => {
            const index = column.cards.findIndex((card) => card.id === cardId)
            if (index === -1) return column

            boardChanged = true
            const nextCard = updater(column.cards[index])
            const cards = column.cards.map((card, cardIndex) =>
                cardIndex === index ? nextCard : card
            )
            return { ...column, cards }
        })

        return boardChanged ? { ...board, columns, updatedAt: nowIso() } : board
    })
}

function normalizeCards(cards: Card[]) {
    return cards.map((card, index) => ({ ...card, order: index }))
}

function collectCardIds(board: Board) {
    return board.columns.flatMap((column) => column.cards.map((card) => card.id))
}

export function BoardsProvider({
    children,
    initialBoards = [],
    initialLabels = [],
}: {
    children: ReactNode
    initialBoards?: Board[]
    initialLabels?: Label[]
}) {
    const { user } = useAuth()
    const [boards, setBoards] = useState<Board[]>(initialBoards)
    const [labels, setLabels] = useState<Label[]>(initialLabels)

    const getBoard = useCallback(
        (boardId: string) => boards.find((board) => board.id === boardId),
        [boards]
    )

    const getCard = useCallback(
        (cardId: string) => findBoardWithCard(boards, cardId)?.card,
        [boards]
    )

    const createBoard = useCallback(
        (input: BoardInput) => {
            const ownerId = user?.id ?? mockUsers[0].id
            const id = createId("board")
            const timestamp = nowIso()

            setBoards((current) => [
                ...current,
                {
                    id,
                    name: input.name.trim(),
                    description: input.description?.trim() || undefined,
                    ownerId,
                    memberIds: [ownerId],
                    parentCardId: null,
                    columns: [],
                    createdAt: timestamp,
                    updatedAt: timestamp,
                },
            ])

            return id
        },
        [user]
    )

    const updateBoard = useCallback((boardId: string, input: BoardInput) => {
        setBoards((current) =>
            current.map((board) =>
                board.id === boardId
                    ? {
                        ...board,
                        name: input.name.trim(),
                        description: input.description?.trim() || undefined,
                        updatedAt: nowIso(),
                    }
                    : board
            )
        )
    }, [])

    const deleteBoard = useCallback((boardId: string) => {
        setBoards((current) => {
            const board = current.find((item) => item.id === boardId)
            if (!board) return current

            const cardIds = collectCardIds(board)
            const internalBoardIds = current
                .filter(
                    (item) =>
                        item.parentCardId !== null &&
                        item.parentCardId !== undefined &&
                        cardIds.includes(item.parentCardId)
                )
                .map((item) => item.id)

            let next = current.filter(
                (item) => item.id !== boardId && !internalBoardIds.includes(item.id)
            )

            if (board.parentCardId) {
                const parentCardId = board.parentCardId
                next = updateCardInBoards(next, parentCardId, (card) => ({
                    ...card,
                    internalBoardId: null,
                    updatedAt: nowIso(),
                }))
            }

            return next
        })
    }, [])

    const addColumn = useCallback((boardId: string, name: string) => {
        const id = createId("column")

        setBoards((current) =>
            current.map((board) => {
                if (board.id !== boardId) return board

                return {
                    ...board,
                    columns: [
                        ...board.columns,
                        {
                            id,
                            boardId,
                            name: name.trim(),
                            order: board.columns.length,
                            cards: [],
                        },
                    ],
                    updatedAt: nowIso(),
                }
            })
        )

        return id
    }, [])

    const renameColumn = useCallback(
        (boardId: string, columnId: string, name: string) => {
            setBoards((current) =>
                current.map((board) =>
                    board.id === boardId
                        ? {
                            ...board,
                            columns: board.columns.map((column) =>
                                column.id === columnId
                                    ? { ...column, name: name.trim() }
                                    : column
                            ),
                            updatedAt: nowIso(),
                        }
                        : board
                )
            )
        },
        []
    )

    const deleteColumn = useCallback((boardId: string, columnId: string) => {
        setBoards((current) => {
            const board = current.find((item) => item.id === boardId)
            if (!board) return current

            const column = board.columns.find((item) => item.id === columnId)
            const cardIds = column?.cards.map((card) => card.id) ?? []
            const internalBoardIds = current
                .filter(
                    (item) =>
                        item.parentCardId !== null &&
                        item.parentCardId !== undefined &&
                        cardIds.includes(item.parentCardId)
                )
                .map((item) => item.id)

            return current
                .filter((item) => !internalBoardIds.includes(item.id))
                .map((item) => {
                    if (item.id !== boardId) return item

                    return {
                        ...item,
                        columns: item.columns
                            .filter((entry) => entry.id !== columnId)
                            .map((entry, index) => ({ ...entry, order: index })),
                        updatedAt: nowIso(),
                    }
                })
        })
    }, [])

    const moveColumn = useCallback(
        (boardId: string, columnId: string, direction: -1 | 1) => {
            setBoards((current) =>
                current.map((board) => {
                    if (board.id !== boardId) return board

                    const sorted = [...board.columns].sort((a, b) => a.order - b.order)
                    const index = sorted.findIndex((column) => column.id === columnId)
                    const target = index + direction
                    if (index === -1 || target < 0 || target >= sorted.length) {
                        return board
                    }

                    const next = [...sorted]
                    ;[next[index], next[target]] = [next[target], next[index]]
                    return {
                        ...board,
                        columns: next.map((column, order) => ({ ...column, order })),
                        updatedAt: nowIso(),
                    }
                })
            )
        },
        []
    )

    const addCard = useCallback(
        (boardId: string, columnId: string, input: CardInput) => {
            const id = createId("card")
            const timestamp = nowIso()

            setBoards((current) =>
                current.map((board) => {
                    if (board.id !== boardId) return board

                    return {
                        ...board,
                        columns: board.columns.map((column) => {
                            if (column.id !== columnId) return column

                            const card: Card = {
                                id,
                                columnId,
                                order: column.cards.length,
                                title: input.title.trim(),
                                description: input.description?.trim() || undefined,
                                labelIds: input.labelIds ?? [],
                                memberIds: input.memberIds ?? [],
                                deadline: input.deadline || undefined,
                                checklists: [],
                                comments: [],
                                internalBoardId: null,
                                createdAt: timestamp,
                                updatedAt: timestamp,
                            }

                            return { ...column, cards: [...column.cards, card] }
                        }),
                        updatedAt: timestamp,
                    }
                })
            )

            return id
        },
        []
    )

    const updateCard = useCallback((cardId: string, input: CardUpdate) => {
        setBoards((current) =>
            updateCardInBoards(current, cardId, (card) => ({
                ...card,
                ...("title" in input && input.title !== undefined
                    ? { title: input.title.trim() }
                    : {}),
                ...("description" in input
                    ? { description: input.description?.trim() || undefined }
                    : {}),
                ...("deadline" in input
                    ? { deadline: input.deadline || undefined }
                    : {}),
                ...(input.labelIds !== undefined ? { labelIds: input.labelIds } : {}),
                ...(input.memberIds !== undefined
                    ? { memberIds: input.memberIds }
                    : {}),
                updatedAt: nowIso(),
            }))
        )
    }, [])

    const deleteCard = useCallback((cardId: string) => {
        setBoards((current) => {
            const location = findBoardWithCard(current, cardId)
            if (!location) return current

            const internalBoardId = location.card.internalBoardId
            const withoutInternal = internalBoardId
                ? current.filter((board) => board.id !== internalBoardId)
                : current

            return withoutInternal.map((board) => {
                if (board.id !== location.board.id) return board

                return {
                    ...board,
                    columns: board.columns.map((column) =>
                        column.id === location.column.id
                            ? {
                                ...column,
                                cards: normalizeCards(
                                    column.cards.filter((card) => card.id !== cardId)
                                ),
                            }
                            : column
                    ),
                    updatedAt: nowIso(),
                }
            })
        })
    }, [])

    const moveCard = useCallback(
        (cardId: string, toColumnId: string, toIndex?: number) => {
            setBoards((current) => {
                const location = findBoardWithCard(current, cardId)
                if (!location) return current

                const { board, column: sourceColumn, card } = location
                const targetColumn = board.columns.find(
                    (column) => column.id === toColumnId
                )
                if (!targetColumn) return current

                const sourceCards = sourceColumn.cards.filter(
                    (item) => item.id !== cardId
                )
                const remainingTarget =
                    sourceColumn.id === targetColumn.id
                        ? sourceCards
                        : targetColumn.cards
                const insertAt =
                    toIndex === undefined
                        ? remainingTarget.length
                        : Math.max(0, Math.min(toIndex, remainingTarget.length))
                const nextTarget = [
                    ...remainingTarget.slice(0, insertAt),
                    { ...card, columnId: toColumnId, updatedAt: nowIso() },
                    ...remainingTarget.slice(insertAt),
                ]

                return current.map((item) => {
                    if (item.id !== board.id) return item

                    return {
                        ...item,
                        columns: item.columns.map((column) => {
                            if (column.id === sourceColumn.id && column.id === toColumnId) {
                                return { ...column, cards: normalizeCards(nextTarget) }
                            }
                            if (column.id === sourceColumn.id) {
                                return { ...column, cards: normalizeCards(sourceCards) }
                            }
                            if (column.id === toColumnId) {
                                return { ...column, cards: normalizeCards(nextTarget) }
                            }
                            return column
                        }),
                        updatedAt: nowIso(),
                    }
                })
            })
        },
        []
    )

    const createLabel = useCallback((input: { name: string; color: string }) => {
        const id = createId("label")
        setLabels((current) => [
            ...current,
            { id, name: input.name.trim(), color: input.color },
        ])
        return id
    }, [])

    const updateLabel = useCallback(
        (labelId: string, input: { name: string; color: string }) => {
            setLabels((current) =>
                current.map((label) =>
                    label.id === labelId
                        ? { ...label, name: input.name.trim(), color: input.color }
                        : label
                )
            )
        },
        []
    )

    const deleteLabel = useCallback((labelId: string) => {
        setLabels((current) => current.filter((label) => label.id !== labelId))
        setBoards((current) =>
            current.map((board) => ({
                ...board,
                columns: board.columns.map((column) => ({
                    ...column,
                    cards: column.cards.map((card) =>
                        card.labelIds.includes(labelId)
                            ? {
                                ...card,
                                labelIds: card.labelIds.filter((id) => id !== labelId),
                                updatedAt: nowIso(),
                            }
                            : card
                    ),
                })),
            }))
        )
    }, [])

    const toggleCardLabel = useCallback((cardId: string, labelId: string) => {
        setBoards((current) =>
            updateCardInBoards(current, cardId, (card) => ({
                ...card,
                labelIds: card.labelIds.includes(labelId)
                    ? card.labelIds.filter((id) => id !== labelId)
                    : [...card.labelIds, labelId],
                updatedAt: nowIso(),
            }))
        )
    }, [])

    const toggleCardMember = useCallback((cardId: string, userId: string) => {
        setBoards((current) =>
            updateCardInBoards(current, cardId, (card) => ({
                ...card,
                memberIds: card.memberIds.includes(userId)
                    ? card.memberIds.filter((id) => id !== userId)
                    : [...card.memberIds, userId],
                updatedAt: nowIso(),
            }))
        )
    }, [])

    const addChecklist = useCallback((cardId: string, title: string) => {
        setBoards((current) =>
            updateCardInBoards(current, cardId, (card) => ({
                ...card,
                checklists: [
                    ...card.checklists,
                    { id: createId("checklist"), title: title.trim(), items: [] },
                ],
                updatedAt: nowIso(),
            }))
        )
    }, [])

    const deleteChecklist = useCallback((cardId: string, checklistId: string) => {
        setBoards((current) =>
            updateCardInBoards(current, cardId, (card) => ({
                ...card,
                checklists: card.checklists.filter(
                    (checklist) => checklist.id !== checklistId
                ),
                updatedAt: nowIso(),
            }))
        )
    }, [])

    const addChecklistItem = useCallback(
        (cardId: string, checklistId: string, text: string) => {
            setBoards((current) =>
                updateCardInBoards(current, cardId, (card) => ({
                    ...card,
                    checklists: card.checklists.map((checklist) =>
                        checklist.id === checklistId
                            ? {
                                ...checklist,
                                items: [
                                    ...checklist.items,
                                    { id: createId("item"), text: text.trim(), done: false },
                                ],
                            }
                            : checklist
                    ),
                    updatedAt: nowIso(),
                }))
            )
        },
        []
    )

    const updateChecklistItem = useCallback(
        (cardId: string, checklistId: string, itemId: string, text: string) => {
            setBoards((current) =>
                updateCardInBoards(current, cardId, (card) => ({
                    ...card,
                    checklists: card.checklists.map((checklist) =>
                        checklist.id === checklistId
                            ? {
                                ...checklist,
                                items: checklist.items.map((item) =>
                                    item.id === itemId
                                        ? { ...item, text: text.trim() }
                                        : item
                                ),
                            }
                            : checklist
                    ),
                    updatedAt: nowIso(),
                }))
            )
        },
        []
    )

    const toggleChecklistItem = useCallback(
        (cardId: string, checklistId: string, itemId: string) => {
            setBoards((current) =>
                updateCardInBoards(current, cardId, (card) => ({
                    ...card,
                    checklists: card.checklists.map((checklist) =>
                        checklist.id === checklistId
                            ? {
                                ...checklist,
                                items: checklist.items.map((item) =>
                                    item.id === itemId
                                        ? { ...item, done: !item.done }
                                        : item
                                ),
                            }
                            : checklist
                    ),
                    updatedAt: nowIso(),
                }))
            )
        },
        []
    )

    const deleteChecklistItem = useCallback(
        (cardId: string, checklistId: string, itemId: string) => {
            setBoards((current) =>
                updateCardInBoards(current, cardId, (card) => ({
                    ...card,
                    checklists: card.checklists.map((checklist) =>
                        checklist.id === checklistId
                            ? {
                                ...checklist,
                                items: checklist.items.filter(
                                    (item) => item.id !== itemId
                                ),
                            }
                            : checklist
                    ),
                    updatedAt: nowIso(),
                }))
            )
        },
        []
    )

    const addComment = useCallback(
        (cardId: string, text: string) => {
            const authorId = user?.id ?? mockUsers[0].id
            setBoards((current) =>
                updateCardInBoards(current, cardId, (card) => ({
                    ...card,
                    comments: [
                        ...card.comments,
                        {
                            id: createId("comment"),
                            cardId,
                            authorId,
                            text: text.trim(),
                            createdAt: nowIso(),
                        },
                    ],
                    updatedAt: nowIso(),
                }))
            )
        },
        [user]
    )

    const createInternalBoard = useCallback(
        (cardId: string) => {
            const location = findBoardWithCard(boards, cardId)
            if (!location) return null

            const { board: sourceBoard, card } = location
            if (card.internalBoardId) return null
            if (sourceBoard.parentCardId) return null

            const boardId = createId("board")
            const timestamp = nowIso()
            const columnId = createId("column")

            const internalBoard: Board = {
                id: boardId,
                name: `Quadro interno — ${card.title}`,
                description: `Quadro interno vinculado ao card "${card.title}".`,
                ownerId: sourceBoard.ownerId,
                memberIds: sourceBoard.memberIds,
                parentCardId: card.id,
                columns: [
                    {
                        id: columnId,
                        boardId,
                        name: "A Fazer",
                        order: 0,
                        cards: [],
                    },
                ],
                createdAt: timestamp,
                updatedAt: timestamp,
            }

            setBoards((current) => {
                const freshLocation = findBoardWithCard(current, cardId)
                if (!freshLocation) return current
                if (freshLocation.card.internalBoardId) return current
                if (freshLocation.board.parentCardId) return current

                const next = [...current, internalBoard]
                return updateCardInBoards(next, cardId, (currentCard) => ({
                    ...currentCard,
                    internalBoardId: boardId,
                    updatedAt: timestamp,
                }))
            })

            return boardId
        },
        [boards]
    )

    const value = useMemo(
        () => ({
            boards,
            labels,
            users: mockUsers,
            getBoard,
            getCard,
            createBoard,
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
            createLabel,
            updateLabel,
            deleteLabel,
            toggleCardLabel,
            toggleCardMember,
            addChecklist,
            deleteChecklist,
            addChecklistItem,
            updateChecklistItem,
            toggleChecklistItem,
            deleteChecklistItem,
            addComment,
            createInternalBoard,
        }),
        [
            boards,
            labels,
            getBoard,
            getCard,
            createBoard,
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
            createLabel,
            updateLabel,
            deleteLabel,
            toggleCardLabel,
            toggleCardMember,
            addChecklist,
            deleteChecklist,
            addChecklistItem,
            updateChecklistItem,
            toggleChecklistItem,
            deleteChecklistItem,
            addComment,
            createInternalBoard,
        ]
    )

    return <BoardsContext.Provider value={value}>{children}</BoardsContext.Provider>
}

export function useBoards() {
    const context = useContext(BoardsContext)
    if (!context) {
        throw new Error("useBoards deve ser usado dentro de BoardsProvider")
    }
    return context
}
