"use client";

import { ArrowLeft, Bot, Clock3, MessageSquareText } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { Card } from "@/components/ui/card";

function SupportCenter() {
  const router = useRouter();

  return (
    <main className="learning-hub">
      <header className="learning-hub-header">
        <button className="lesson-back" onClick={() => router.push("/")}><ArrowLeft size={15} /> Dashboard</button>
        <div className="learning-hub-brand"><Bot size={16} /> ZSYSPRO HUB / SUPPORT CENTER</div>
      </header>

      <div className="learning-hub-content">
        <section className="learning-hub-hero">
          <div className="learning-hub-eyebrow">HELP &amp; GUIDANCE</div>
          <h1>Support center</h1>
          <p>We’re preparing a smarter way to help with z/OS learning and platform questions.</p>
        </section>

        <Card className="mx-auto max-w-2xl border-violet-100 p-8 text-center sm:p-12">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-violet-700">
            <Clock3 size={27} />
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> In progress
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">AI chat support is coming later</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">
            The support chat is not available yet. For now, ask the community and get help from other learners and mainframe professionals.
          </p>
          <button className="learning-module-link mx-auto mt-6" onClick={() => router.push("/community")}>
            <MessageSquareText size={14} /> Ask the community
          </button>
        </Card>
      </div>
    </main>
  );
}

export default function SupportPage() {
  return <AuthGate><SupportCenter /></AuthGate>;
}
