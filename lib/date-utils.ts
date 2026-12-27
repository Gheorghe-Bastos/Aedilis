import { differenceInCalendarDays, format, isBefore, startOfDay } from "date-fns"
import { ptBR } from "date-fns/locale"

export type DeadlineStatus = "overdue" | "soon" | "on-track"

export function getDeadlineInfo(deadline: string) {
    const date = new Date(deadline)
    if (Number.isNaN(date.getTime())) return null

    const due = startOfDay(date)
    const today = startOfDay(new Date())
    const days = differenceInCalendarDays(due, today)

    const status: DeadlineStatus = isBefore(due, today)
        ? "overdue"
        : days <= 3
            ? "soon"
            : "on-track"

    const badgeLabel =
        status === "overdue"
            ? days === -1
                ? "Atrasado há 1 dia"
                : `Atrasado há ${Math.abs(days)} dias`
            : status === "soon"
                ? days === 0
                    ? "Vence hoje"
                    : days === 1
                        ? "Vence amanhã"
                        : `Vence em ${days} dias`
                : "No prazo"

    const className =
        status === "overdue"
            ? "text-destructive"
            : status === "soon"
                ? "text-amber-600 dark:text-amber-400"
                : "text-muted-foreground"

    return {
        date,
        days,
        status,
        shortLabel: format(date, "dd MMM", { locale: ptBR }),
        fullLabel: format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }),
        badgeLabel,
        className,
    }
}
