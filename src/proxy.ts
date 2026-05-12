import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

/**
 * Middleware using edge-compatible auth config.
 * Route protection is handled via the `authorized` callback in auth.config.ts.
 * No PrismaAdapter or pg imports here — fully edge-safe.
 */
export const proxy = NextAuth(authConfig).auth;
export default proxy;

export const config = {
  matcher: [
    "/vault/:path*",
    "/recommend/:path*",
    "/dashboard/:path*",
    "/opportunities/:path*",
    "/settings/:path*",
    "/insights/:path*",
    "/simulator/:path*",
    "/reports/:path*",
  ],
};
