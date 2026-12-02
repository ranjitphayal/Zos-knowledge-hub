"use client";

import { ArrowLeft, ArrowUpRight, BookOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { Card } from "@/components/ui/card";
import { courseModules } from "./course-content";

function LearningPaths() {
  const router = useRouter();

  return (
    <main className="learning-hub">
      <header className="learning-hub-header">
        <button className="lesson-back" onClick={() => router.push("/")}>
          <ArrowLeft size={15} /> Dashboard
        </button>
        <div className="learning-hub-brand"><BookOpen size={16} /> ZSYSPRO HUB / LEARNING PATHS</div>
      </header>

      <div className="learning-hub-content">
        <section className="learning-hub-hero">
          <div className="learning-hub-eyebrow">ORIGINAL ZSYSPRO HUB COURSES</div>
          <h1>Learning paths</h1>
          <p>Work through the lessons, then pass each server-graded quiz with at least 80% to complete its course.</p>
        </section>

        <section className="learning-resources-section" aria-labelledby="course-list-title">
          <div className="learning-section-heading">
            <div>
              <div className="learning-hub-eyebrow">COURSES WITH QUIZZES</div>
              <h2 id="course-list-title">Choose a learning path</h2>
              <p>{courseModules.length} original courses. External learning links are collected separately in the Knowledge Base.</p>
            </div>
          </div>
          <div className="learning-resource-grid">
            {courseModules.map((course) => (
              <Card className="learning-resource-card" key={course.slug}>
                <div className="learning-resource-meta">
                  <span>ZSYSPRO HUB</span>
                  <span className="learning-topic-chip">{course.level}</span>
                  <span className="learning-topic-chip">{course.minutes} min</span>
                </div>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <button className="learning-module-link" onClick={() => router.push(`/learning/${course.slug}`)}>
                  Start course <ArrowUpRight size={14} />
                </button>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LearningPage() {
  return <AuthGate><LearningPaths /></AuthGate>;
}
