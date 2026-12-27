"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { IconCheck } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { mockAccounts } from "@/lib/mock-data"

type AuthFormProps = {
    mode: "login" | "register"
}

export function AuthForm({ mode }: AuthFormProps) {
    const router = useRouter()
    const { login, register } = useAuth()

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const isLogin = mode === "login"
    const demoAccount = mockAccounts[0]

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError(null)
        setIsSubmitting(true)

        const result = isLogin
            ? login(email, password)
            : register(name, email, password)

        setIsSubmitting(false)

        if (!result.ok) {
            setError(result.error)
            return
        }

        router.replace("/projetos")
    }

    function fillDemoAccount() {
        setEmail(demoAccount.email)
        setPassword(demoAccount.password)
        setError(null)
    }

    return (
        <Card className="w-full max-w-md gap-6 border-border p-6 shadow-sm">
            <CardHeader className="gap-1">
                <p className="text-sm font-semibold text-muted-foreground">Vilicus</p>
                <CardTitle className="text-2xl font-semibold">
                    {isLogin ? "Entrar na sua conta" : "Criar sua conta"}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                    {isLogin
                        ? "Acesse seus quadros, colunas e cards."
                        : "Cadastre-se para começar a organizar seu trabalho."}
                </p>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
                <FieldGroup className="gap-4">
                    {!isLogin && (
                        <Field>
                            <FieldLabel htmlFor="name">Nome</FieldLabel>
                            <Input
                                id="name"
                                type="text"
                                autoComplete="name"
                                placeholder="Seu nome completo"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                            />
                        </Field>
                    )}

                    <Field>
                        <FieldLabel htmlFor="email">E-mail</FieldLabel>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="voce@exemplo.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password">Senha</FieldLabel>
                        <Input
                            id="password"
                            type="password"
                            autoComplete={isLogin ? "current-password" : "new-password"}
                            placeholder="Mínimo de 6 caracteres"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                    </Field>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                        >
                            {error}
                        </p>
                    )}

                    <Button type="submit" size="lg" disabled={isSubmitting}>
                        <IconCheck className="size-4" />
                        {isLogin ? "Entrar" : "Criar conta"}
                    </Button>

                    {isLogin && (
                        <Button type="button" variant="outline" onClick={fillDemoAccount}>
                            Usar conta de demonstração
                        </Button>
                    )}
                </FieldGroup>
            </form>

            {isLogin && (
                <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                    Conta demo: <span className="font-medium text-foreground">{demoAccount.email}</span>{" "}
                    / <span className="font-medium text-foreground">{demoAccount.password}</span>
                </p>
            )}

            <p className="text-center text-sm text-muted-foreground">
                {isLogin ? (
                    <>
                        Não tem conta?{" "}
                        <Link href="/cadastro" className="font-medium text-foreground underline underline-offset-4">
                            Cadastre-se
                        </Link>
                    </>
                ) : (
                    <>
                        Já tem conta?{" "}
                        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
                            Entrar
                        </Link>
                    </>
                )}
            </p>
        </Card>
    )
}
