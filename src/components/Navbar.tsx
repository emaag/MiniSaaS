
"use client";

import { signOut, useSession } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <h1 className="text-lg font-bold text-gray-900">
          <span className="text-blue-600">Mini</span>SaaS
        </h1>
        <div className="flex items-center gap-4">
          {session?.user && (
            <span className="hidden text-sm text-gray-500 sm:inline">
              {session.user.email}
            </span>
          )}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
