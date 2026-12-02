"use client";

import { ArrowLeft, ArrowUpRight, Briefcase, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { Card } from "@/components/ui/card";

type RoleCategory = "zos" | "storage" | "networking" | "security" | "development";

type RoleSearch = {
  category: RoleCategory;
  title: string;
  description: string;
  terms: string;
};

const categoryLabels: Record<RoleCategory, string> = {
  zos: "z/OS & operations",
  storage: "Storage",
  networking: "Networking",
  security: "Security",
  development: "Development & data",
};

const roles: RoleSearch[] = [
  { category: "zos", title: "z/OS systems programming", description: "System programmers, z/OS administrators, systems engineers, and infrastructure specialists.", terms: "z/OS mainframe system programmer" },
  { category: "zos", title: "Mainframe operations", description: "Mainframe operators, production control, scheduling, JES2, and batch operations.", terms: "mainframe operator JES2 batch operations" },
  { category: "development", title: "COBOL, JCL & batch", description: "COBOL developers, JCL specialists, batch application support, and modernization roles.", terms: "mainframe COBOL JCL developer" },
  { category: "storage", title: "Mainframe storage", description: "DFSMS, z/OS storage administration, IBM Z storage, tape, DASD, and enterprise storage roles.", terms: "mainframe storage DFSMS IBM Z" },
  { category: "networking", title: "Mainframe networking", description: "TCP/IP, Communications Server, network systems programming, and mainframe connectivity.", terms: "mainframe z/OS TCP/IP network engineer" },
  { category: "security", title: "Mainframe security", description: "RACF, ACF2, Top Secret, identity, access management, and mainframe security engineering.", terms: "mainframe RACF ACF2 security engineer" },
  { category: "development", title: "CICS, Db2 & transaction systems", description: "CICS systems programmers, Db2 administrators, and transaction-processing developers.", terms: "mainframe CICS Db2 systems programmer" },
  { category: "development", title: "z/OS UNIX, Zowe & automation", description: "USS, shell, Python, Ansible, Zowe, and mainframe DevOps or automation positions.", terms: "z/OS UNIX Zowe mainframe DevOps" },
];

const filters: Array<{ value: RoleCategory | "all"; label: string }> = [
  { value: "all", label: "All roles" },
  ...Object.entries(categoryLabels).map(([value, label]) => ({ value: value as RoleCategory, label })),
];

const jobBoards = [
  { label: "Google Jobs", url: (terms: string) => `https://www.google.com/search?q=${encodeURIComponent(`${terms} jobs`)}` },
  { label: "LinkedIn Jobs", url: (terms: string) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(terms)}` },
  { label: "Indeed", url: (terms: string) => `https://www.indeed.com/jobs?q=${encodeURIComponent(terms)}` },
  { label: "Dice", url: (terms: string) => `https://www.dice.com/jobs?q=${encodeURIComponent(terms)}` },
];

function CareerCenter() {
  const router = useRouter();
  const [category, setCategory] = useState<RoleCategory | "all">("all");
  const [search, setSearch] = useState("");

  const visibleRoles = useMemo(() => roles.filter((role) => {
    const matchesCategory = category === "all" || role.category === category;
    const matchesSearch = `${role.title} ${role.description} ${role.terms}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  }), [category, search]);

  return (
    <main className="learning-hub">
      <header className="learning-hub-header">
        <button className="lesson-back" onClick={() => router.push("/")}><ArrowLeft size={15} /> Dashboard</button>
        <div className="learning-hub-brand"><Briefcase size={16} /> ZSYSPRO HUB / CAREER CENTER</div>
      </header>

      <div className="learning-hub-content">
        <section className="learning-hub-hero">
          <div className="learning-hub-eyebrow">PUBLIC JOB SEARCHES</div>
          <h1>Mainframe career center</h1>
          <p>Find current public postings across z/OS, storage, networking, security, operations, development, and related mainframe specialties.</p>
        </section>

        <Card className="mb-7 border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-slate-600">
          These are live searches on external job boards, not copied vacancies. Results, locations, availability, and application requirements are controlled by each publisher; no search can guarantee every open role.
        </Card>

        <section className="learning-resources-section" aria-labelledby="career-search-title">
          <div className="learning-section-heading">
            <div>
              <div className="learning-hub-eyebrow">SEARCH BY SPECIALTY</div>
              <h2 id="career-search-title">Mainframe roles</h2>
              <p>Choose a specialty and open a current search on the job board you prefer.</p>
            </div>
          </div>
          <div className="learning-resource-controls">
            <div className="learning-resource-filters" role="group" aria-label="Filter jobs by specialty">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  aria-pressed={category === filter.value}
                  className={category === filter.value ? "learning-filter learning-filter-active" : "learning-filter"}
                  onClick={() => setCategory(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <label className="learning-search">
              <Search size={15} />
              <input aria-label="Search specialties" placeholder="Search roles…" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
          </div>
          <div className="learning-resource-grid">
            {visibleRoles.map((role) => (
              <Card className="learning-resource-card" key={role.title}>
                <div className="learning-resource-meta">
                  <span>{categoryLabels[role.category]}</span>
                  <span className="learning-topic-chip">Live external search</span>
                </div>
                <h3>{role.title}</h3>
                <p>{role.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {jobBoards.map((board) => (
                    <a
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-violet-700 hover:border-violet-200 hover:bg-violet-50"
                      href={board.url(role.terms)}
                      key={board.label}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {board.label} <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
              </Card>
            ))}
            {visibleRoles.length === 0 && <p className="learning-feed-empty">No role categories match your search.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function CareerPage() {
  return <AuthGate><CareerCenter /></AuthGate>;
}
