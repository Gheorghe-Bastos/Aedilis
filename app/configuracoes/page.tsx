import { SettingsPanel } from "@/components/settings-panel"

export default function SettingsPage() {
    return (
        <div className="flex flex-col gap-5 p-5">
            <header>
                <h1 className="text-xl font-semibold text-foreground">Configurações</h1>
                <p className="text-sm text-muted-foreground">
                    Preferências de aparência e notificações do protótipo.
                </p>
            </header>
            <SettingsPanel />
        </div>
    )
}
