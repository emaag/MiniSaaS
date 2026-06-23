// NextAuth config — credentials provider with JWT sessions

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      // authorize() is called on every login attempt.
      // Returns a user object on success (stored in JWT), or null to reject.
      // We use bcrypt.compare() for timing-safe password verification.
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user) return null;

        const valid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!valid) return null;

        // Only return safe fields — password is never included in the token
        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  // Custom login page instead of the default NextAuth sign-in form
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    // Embed the user's database ID into the JWT so we can identify them
    // in API routes without an extra DB lookup on every request
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    // Expose the user ID on the session object for client-side access
    async session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
});
