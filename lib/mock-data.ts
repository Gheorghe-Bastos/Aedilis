import type { Account, User } from "@/types"

export const mockAccounts: Account[] = [
    {
        id: "user-1",
        name: "Ana Souza",
        email: "ana.souza@vilicus.app",
        initials: "AS",
        password: "vilicus123",
    },
    {
        id: "user-2",
        name: "Bruno Carvalho",
        email: "bruno.carvalho@vilicus.app",
        initials: "BC",
        password: "vilicus123",
    },
    {
        id: "user-3",
        name: "Carla Mendes",
        email: "carla.mendes@vilicus.app",
        initials: "CM",
        password: "vilicus123",
    },
    {
        id: "user-4",
        name: "Diego Rocha",
        email: "diego.rocha@vilicus.app",
        initials: "DR",
        password: "vilicus123",
    },
]

export const mockUsers: User[] = mockAccounts.map((account) => ({
    id: account.id,
    name: account.name,
    email: account.email,
    avatarUrl: account.avatarUrl,
    initials: account.initials,
}))
