"use client"

import { useState, type FormEvent } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { MessageSquare, Send } from "lucide-react"
import type { Card } from "@/types"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"

export function CardComments({ card }: { card: Card }) {
    const { addComment, users } = useBoards()
    const [text, setText] = useState("")

    const sortedComments = [...card.comments].sort(
        (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = text.trim()
        if (!trimmed) return
        addComment(card.id, trimmed)
        setText("")
    }

    return (
        <DetailSection icon={MessageSquare} title="Comentários">
            {sortedComments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Nenhum comentário ainda.
                </p>
            ) : (
                <div className="flex flex-col gap-3">
                    {sortedComments.map((comment) => {
                        const author = users.find(
                            (user) => user.id === comment.authorId
                        )
                        return (
                            <div key={comment.id} className="flex gap-2.5">
                                <Avatar size="sm" className="mt-0.5">
                                    <AvatarFallback className="text-[0.6rem]">
                                        {author?.initials ?? "?"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-xl bg-muted/50 px-3 py-2">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                        <span className="text-xs font-semibold text-foreground">
                                            {author?.name ?? "Usuário"}
                                        </span>
                                        <span className="text-[0.7rem] text-muted-foreground">
                                            {format(
                                                new Date(comment.createdAt),
                                                "dd MMM yyyy 'às' HH:mm",
                                                { locale: ptBR }
                                            )}
                                        </span>
                                    </div>
                                    <p className="whitespace-pre-wrap text-sm text-foreground">
                                        {comment.text}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                <Textarea
                    placeholder="Escreva um comentário..."
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    className="min-h-16"
                />
                <Button
                    type="submit"
                    size="sm"
                    className="w-fit"
                    disabled={!text.trim()}
                >
                    <Icon icon={Send} size="xs" />
                    Comentar
                </Button>
            </form>
        </DetailSection>
    )
}
