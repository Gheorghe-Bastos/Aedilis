"use client"

import { Check, Users } from "lucide-react"
import type { Card, User } from "@/types"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"
import { cn } from "@/lib/utils"

export function CardMemberPicker({
    card,
    users,
}: {
    card: Card
    users: User[]
}) {
    const { toggleCardMember } = useBoards()

    return (
        <DetailSection icon={Users} title="Membros">
            {users.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Nenhum membro disponível.
                </p>
            ) : (
                <div className="flex flex-col gap-1">
                    {users.map((member) => {
                        const selected = card.memberIds.includes(member.id)
                        return (
                            <button
                                key={member.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => toggleCardMember(card.id, member.id)}
                                className={cn(
                                    "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors",
                                    selected
                                        ? "border-primary/40 bg-primary/5"
                                        : "border-transparent hover:bg-muted/60"
                                )}
                            >
                                <Avatar size="sm">
                                    <AvatarFallback className="text-[0.6rem]">
                                        {member.initials}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="truncate text-sm font-medium text-foreground">
                                        {member.name}
                                    </span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        {member.email}
                                    </span>
                                </span>
                                {selected && (
                                    <Icon
                                        icon={Check}
                                        size="sm"
                                        className="text-primary"
                                    />
                                )}
                            </button>
                        )
                    })}
                </div>
            )}
        </DetailSection>
    )
}
