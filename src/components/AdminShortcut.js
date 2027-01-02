"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// There is no Admin link on the site. Admins have one in their profile menu, and Alt + Shift + A
// (Option + Shift + A on a Mac) opens it from anywhere. The admin page still checks who you are.
export default function AdminShortcut() {
  const router = useRouter();

  useEffect(() => {
    const open = (event) => {
      if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || event.code !== "KeyA") return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      router.push("/admin");
    };
    window.addEventListener("keydown", open);
    return () => window.removeEventListener("keydown", open);
  }, [router]);

  return null;
}
