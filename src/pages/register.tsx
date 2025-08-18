import { useRouter } from "next/router";
import { useEffect } from "react";
import { ensureSession } from "@/lib/session";

export default function Register() {
  const router = useRouter();
  useEffect(() => { const id = ensureSession(); if (id) router.replace("/assessments"); }, [router]);
  return (
    <main className="max-w-xl mx-auto p-6">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-2">Registering...</h1>
        <p className="muted">Creating a session and redirecting you to assessments.</p>
      </div>
    </main>
  );
}
