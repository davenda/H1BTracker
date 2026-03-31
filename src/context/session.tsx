"use client";

/**
 * src/context/session.tsx
 * Thin wrapper around next-auth/react SessionProvider so it can
 * be used inside the "use client" component tree.
 */

export { SessionProvider } from "next-auth/react";
export { useSession, signIn, signOut } from "next-auth/react";

