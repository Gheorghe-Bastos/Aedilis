export type User = {
    id: string
    name: string
    email: string
    avatarUrl?: string
    initials: string
}

export type Account = User & {
    password: string
}
