import Link from "next/link"
import { cn } from "@/lib/utils"

export function Footer2({ className }: { className?: string }) {
    return (
        <footer
            className={cn(
                "border-t border-border px-5 py-4 text-xs text-muted-foreground",
                className
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p>© 2026 Vilicus. Gestão de quadros, colunas e cards.</p>
                <nav aria-label="Links do rodapé" className="flex items-center gap-4">
                    <Link href="/projetos" className="hover:text-foreground">
                        Projetos
                    </Link>
                    <Link href="/conta" className="hover:text-foreground">
                        Conta
                    </Link>
                    <Link href="/configuracoes" className="hover:text-foreground">
                        Configurações
                    </Link>
                </nav>
            </div>
        </footer>
    )
}
