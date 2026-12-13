"use client";

import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      variant="outline"
      onClick={async () => {
        const res = await fetch("/api/auth/session", { method: "DELETE" });
        if (res.ok) window.location.assign("/login");
      }}
    >
      Sign out
    </Button>
  );
}
