import AuthHeader from "@/components/auth/auth-header"

import LoginForm from "./ui/login-form"

export default function LoginPage() {
  return (
    <>
      <AuthHeader title="Welcome back">
        Sign in with your workspace credentials to continue.
      </AuthHeader>
      <LoginForm />
    </>
  )
}
