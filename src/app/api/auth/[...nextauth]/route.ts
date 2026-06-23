// Catch-all route for NextAuth
/**
 * NextAuth.js Catch-All API Route
 *
 * The [...nextauth] dynamic segment captures all auth-related paths.
 * Re-exports the GET and POST handlers from the centralized auth config.
 */

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
