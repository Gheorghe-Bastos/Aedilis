"use client"

import { format } from "date-fns"
import { CalendarClock, Trash } from "lucide-react"
import type { Card } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Icon } from "@/components/icon"
import { DetailSection } from "@/components/cards/detail-section"
import { useBoards } from "@/lib/boards-context"
import { getDeadlineInfo } from "@/lib/date-utils"
import { cn } from "@/lib/utils"

export function CardDeadlineSection({ card }: { card: Card }) {
    const { updateCard } = useBoards()
    const deadlineInfo = card.deadline ? getDeadlineInfo(card.deadline) : null

    const inputValue =
        card.deadline && deadlineInfo
            ? format(deadlineInfo.date, "yyyy-MM-dd")
            : ""

    function handleChange(value: string) {
        updateCard(card.id, {
            deadline: value ? new Date(`${value}T12:00:00`).toISOString() : undefined,
        })
    }

    return (
        <DetailSection icon={CalendarClock} title="Prazo">
            <div className="flex flex-wrap items-center gap-2">
                <Input
                    type="date"
                    className="w-fit"
                    value={inputValue}
                    onChange={(event) => handleChange(event.target.value)}
                    aria-label="Data de prazo"
                />
                {card.deadline && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateCard(card.id, { deadline: undefined })}
                    >
                        <Icon icon={Trash} size="xs" />
                        Remover prazo
                    </Button>
                )}
            </div>

            {deadlineInfo && (
                <div
                    className={cn(
                        "flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs",
                        deadlineInfo.className
                    )}
                >
                    <span className="font-medium">{deadlineInfo.fullLabel}</span>
                    <span className="rounded-full bg-background px-2 py-0.5 font-semibold">
                        {deadlineInfo.badgeLabel}
                    </span>
                </div>
            )}
        </DetailSection>
    )
}
