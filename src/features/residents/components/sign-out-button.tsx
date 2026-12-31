"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "../auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div>
      <button type="button" className="ui-text-link" disabled={busy} onClick={async () => {
        setBusy(true);
        setError(false);
        try {
          const result = await authClient.signOut();
          if (result.error) throw new Error();
          router.replace("/");
        } catch {
          setError(true);
          setBusy(false);
        }
      }}>
        تسجيل الخروج
      </button>
      {error && <p role="alert" className="text-sm text-red-800">تعذّر تسجيل الخروج. حاول مرة أخرى.</p>}
    </div>
  );
}
