"use client"

import { useState } from "react"
import { useTheme } from "next-themes"
import { Bell, Monitor, Moon, Save, Sun } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"

const themeOptions = [
    { value: "light", label: "Claro", icon: Sun },
    { value: "dark", label: "Escuro", icon: Moon },
    { value: "system", label: "Sistema", icon: Monitor },
]

export function SettingsPanel() {
    const { theme, setTheme } = useTheme()
    const [emailNotifications, setEmailNotifications] = useState(true)
    const [deadlineAlerts, setDeadlineAlerts] = useState(true)

    return (
        <div className="flex max-w-2xl flex-col gap-4">
            <Card className="gap-3 p-4">
                <div>
                    <h2 className="text-sm font-semibold text-foreground">Aparência</h2>
                    <p className="text-xs text-muted-foreground">
                        Escolha como o sistema deve ser exibido.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {themeOptions.map((option) => {
                        const isActive = theme === option.value
                        return (
                            <Button
                                key={option.value}
                                type="button"
                                variant={isActive ? "default" : "outline"}
                                className={cn("gap-1.5")}
                                aria-pressed={isActive}
                                onClick={() => setTheme(option.value)}
                            >
                                <Icon icon={option.icon} size="sm" />
                                {option.label}
                            </Button>
                        )
                    })}
                </div>
            </Card>

            <Card className="gap-3 p-4">
                <div className="flex items-center gap-2">
                    <Icon icon={Bell} size="sm" className="text-muted-foreground" />
                    <h2 className="text-sm font-semibold text-foreground">
                        Notificações
                    </h2>
                </div>
                <label className="flex cursor-pointer items-start gap-2">
                    <Checkbox
                        checked={emailNotifications}
                        onCheckedChange={(checked) =>
                            setEmailNotifications(checked)
                        }
                    />
                    <span className="flex flex-col">
                        <span className="text-sm text-foreground">
                            Resumo por e-mail
                        </span>
                        <span className="text-xs text-muted-foreground">
                            Receba um resumo diário das atualizações dos seus quadros.
                        </span>
                    </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2">
                    <Checkbox
                        checked={deadlineAlerts}
                        onCheckedChange={(checked) => setDeadlineAlerts(checked)}
                    />
                    <span className="flex flex-col">
                        <span className="text-sm text-foreground">
                            Alertas de prazo
                        </span>
                        <span className="text-xs text-muted-foreground">
                            Seja avisado quando um card estiver próximo do prazo.
                        </span>
                    </span>
                </label>
            </Card>

            <Button
                className="w-fit"
                onClick={() => toast.success("Configurações salvas.")}
            >
                <Icon icon={Save} size="sm" />
                Salvar configurações
            </Button>
        </div>
    )
}
