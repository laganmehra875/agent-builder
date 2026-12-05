import { prisma } from "@/lib/db";

export async function getGithubToken(userId: string): Promise<string | null> {
    const account = await prisma.account.findFirst({
        where: { userId, providerId: "github" },
    });
    return account?.accessToken ?? null;
}
