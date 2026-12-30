"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminShortcut() {
  const pathname = usePathname();
  // On the homepage, Privacy, Terms and Admin live in the footer at the end of the page.
  if (pathname === "/") return null;

  return (
    <div className="fixed bottom-4 right-4 flex items-center z-50">
      {pathname !== "/admin" && (
        <Link
          href="/admin"
          className="text-xs font-medium text-zinc-600 hover:text-zinc-300 transition-all"
        >
          Admin
        </Link>
      )}
    </div>
  );
}
