"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { AuthGate } from "@/components/auth-gate";

function SignedInNotice() {
  return (
    <main className="auth-page">
      <section className="auth-card text-center">
        <CheckCircle2 className="mx-auto text-emerald-500" size={32} />
        <h1 className="mt-4 text-xl font-bold text-slate-900">You’re already signed in</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Continue to the hub to browse courses and save your learning progress.</p>
        <Link className="auth-submit mt-6 inline-flex items-center justify-center gap-2" href="/">
          <ArrowLeft size={15} /> Go to the hub
        </Link>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return <AuthGate><SignedInNotice /></AuthGate>;
}
