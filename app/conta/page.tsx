import { ProfileDetails } from "@/components/profile"

export default function AccountPage() {
    return (
        <div className="flex flex-col gap-5 p-5">
            <header>
                <h1 className="text-xl font-semibold text-foreground">Minha conta</h1>
                <p className="text-sm text-muted-foreground">
                    Informações do seu perfil e dos quadros em que participa.
                </p>
            </header>
            <ProfileDetails />
        </div>
    )
}
