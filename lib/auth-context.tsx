"use client"

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react"
import type { Account, User } from "@/types"
import { mockAccounts } from "@/lib/mock-data"

const SESSION_KEY = "vilicus:session"
const ACCOUNTS_KEY = "vilicus:accounts"

type AuthResult = { ok: true } | { ok: false; error: string }

type AuthContextValue = {
    user: User | null
    isReady: boolean
    login: (email: string, password: string) => AuthResult
    register: (name: string, email: string, password: string) => AuthResult
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toPublicUser(account: Account): User {
    return {
        id: account.id,
        name: account.name,
        email: account.email,
        avatarUrl: account.avatarUrl,
        initials: account.initials,
    }
}

function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
}

function readAccounts(): Account[] {
    try {
        const raw = localStorage.getItem(ACCOUNTS_KEY)
        if (!raw) return mockAccounts

        const stored = JSON.parse(raw) as Account[]
        if (!Array.isArray(stored)) return mockAccounts

        const merged = new Map(mockAccounts.map((account) => [account.email, account]))
        stored.forEach((account) => merged.set(account.email, account))
        return [...merged.values()]
    } catch {
        return mockAccounts
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [accounts, setAccounts] = useState<Account[]>(mockAccounts)
    const [user, setUser] = useState<User | null>(null)
    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const loadedAccounts = readAccounts()
            setAccounts(loadedAccounts)

            const sessionId = localStorage.getItem(SESSION_KEY)
            const sessionUser = loadedAccounts.find((account) => account.id === sessionId)
            if (sessionUser) setUser(toPublicUser(sessionUser))

            setIsReady(true)
        }, 0)

        return () => window.clearTimeout(timer)
    }, [])

    const persistAccounts = useCallback((next: Account[]) => {
        setAccounts(next)
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next))
    }, [])

    const login = useCallback(
        (email: string, password: string): AuthResult => {
            const normalizedEmail = email.trim().toLowerCase()
            const account = accounts.find(
                (item) => item.email.toLowerCase() === normalizedEmail
            )

            if (!account || account.password !== password) {
                return { ok: false, error: "E-mail ou senha inválidos." }
            }

            const publicUser = toPublicUser(account)
            setUser(publicUser)
            localStorage.setItem(SESSION_KEY, publicUser.id)
            return { ok: true }
        },
        [accounts]
    )

    const register = useCallback(
        (name: string, email: string, password: string): AuthResult => {
            const trimmedName = name.trim()
            const normalizedEmail = email.trim().toLowerCase()

            if (!trimmedName) {
                return { ok: false, error: "Informe seu nome." }
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                return { ok: false, error: "Informe um e-mail válido." }
            }

            if (password.length < 6) {
                return { ok: false, error: "A senha deve ter ao menos 6 caracteres." }
            }

            if (accounts.some((account) => account.email.toLowerCase() === normalizedEmail)) {
                return { ok: false, error: "Já existe uma conta com este e-mail." }
            }

            const account: Account = {
                id: `user-${Date.now()}`,
                name: trimmedName,
                email: normalizedEmail,
                initials: getInitials(trimmedName),
                password,
            }

            const nextAccounts = [...accounts, account]
            persistAccounts(nextAccounts)

            const publicUser = toPublicUser(account)
            setUser(publicUser)
            localStorage.setItem(SESSION_KEY, publicUser.id)
            return { ok: true }
        },
        [accounts, persistAccounts]
    )

    const logout = useCallback(() => {
        setUser(null)
        localStorage.removeItem(SESSION_KEY)
    }, [])

    const value = useMemo(
        () => ({ user, isReady, login, register, logout }),
        [user, isReady, login, register, logout]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error("useAuth deve ser usado dentro de AuthProvider")
    }
    return context
}
