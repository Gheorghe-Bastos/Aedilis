"use client"

import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Icon } from "@/components/icon"

export interface DetailSectionProps {
    icon: LucideIcon
    title: string
    action?: ReactNode
    children: ReactNode
}

export function DetailSection({
    icon,
    title,
    action,
    children,
}: DetailSectionProps) {
    return (
        <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Icon icon={icon} size="sm" className="text-muted-foreground" />
                    {title}
                </h3>
                {action}
            </div>
            {children}
        </section>
    )
}
