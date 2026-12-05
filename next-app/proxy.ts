import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

function isProtected(path: string) {
    return path === "/" || path.startsWith("/agents");
}

export function proxy(request: NextRequest) {
    const path = request.nextUrl.pathname;
    const session = getSessionCookie(request);

    if (isProtected(path) && !session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

export { proxy as middleware };

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
