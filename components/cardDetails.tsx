"use client"

import type { Card } from "@/types"

export function CardDetail({ card }: { card: Card }) {
    return (
        <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-foreground">{card.title}</h2>
            <p className="text-sm text-muted-foreground">
                Os detalhes completos do card serão exibidos aqui.
            </p>
        </div>
    )
}
