import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/agents");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b px-6">
        <Logo />
        <div className="flex items-center gap-3">
          <ModeToggle />
          <Link href="/login" className={buttonVariants({ size: "sm" })}>
            Sign In
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex max-w-md flex-col items-center gap-4 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            Agent Builder
          </h1>
          <p className="text-muted-foreground text-sm">
            Build, configure, and orchestrate intelligent AI agents.
          </p>

          <Link href="/login" className={buttonVariants({ className: "mt-2" })}>
            Go to Login
          </Link>
        </div>
      </main>
    </div>
  );
}
