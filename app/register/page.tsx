import { RegistrationForm } from "@/components/registration-form"

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Certificate Registration</h1>
          <p className="text-muted-foreground">Register to receive your certificate</p>
        </div>
        <RegistrationForm />
      </div>
    </main>
  )
}
