import Image from "next/image"

type AuthHeaderProps = {
  title: string
  children: React.ReactNode
}

const AuthHeader = ({ title, children }: AuthHeaderProps) => (
  <div className="flex flex-col items-center text-center">
    <Image
      src="/euLogo.jpeg"
      alt="EU"
      width={56}
      height={56}
      priority
      className="size-14 animate-rise rounded-2xl shadow-[0_0_48px_-8px_rgba(250,204,5,0.45)] ring-1 ring-white/15 motion-reduce:animate-none"
    />
    <h1 className="mt-7 animate-rise text-3xl font-semibold tracking-tight [animation-delay:80ms] motion-reduce:animate-none">
      {title}
    </h1>
    <p className="mt-2.5 max-w-full animate-rise text-sm text-balance text-white/65 [animation-delay:140ms] motion-reduce:animate-none">
      {children}
    </p>
  </div>
)

export default AuthHeader
