import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { UserButton } from "@/modules/auth/components/user-button";

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b px-6">
        <Logo />
        <div className="flex items-center gap-3">
          <ModeToggle />
          {session ? (
            <UserButton user={session.user} />
          ) : (
            <Link href="/login" className={buttonVariants({ size: "sm" })}>
              Sign In
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex max-w-md flex-col items-center gap-4 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {session ? `Welcome back, ${session.user.name || "User"}!` : "Agent Builder"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {session
              ? `You are signed in as ${session.user.email}. Your GitHub authentication is fully working!`
              : "Build, configure, and orchestrate intelligent AI agents."}
          </p>

          {!session && (
            <Link href="/login" className={buttonVariants({ className: "mt-2" })}>
              Go to Login
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
