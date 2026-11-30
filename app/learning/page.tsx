"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, ExternalLink, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { Card } from "@/components/ui/card";

type Topic = "zos" | "storage" | "networking";
type TopicFilter = "all" | Topic;

type Resource = {
  title: string;
  description: string;
  url: string;
  publisher: "IBM" | "Community";
  topics: Topic[];
};

type CoreModule = {
  title: string;
  description: string;
  slug: string;
};

type LearningUpdate = {
  title: string;
  url: string;
  publishedAt: string;
  categories: Topic[];
};

type UpdatesResponse = {
  source: string;
  sourceUrl: string;
  updatedAt: string | null;
  items: LearningUpdate[];
};

function isUpdatesResponse(value: unknown): value is UpdatesResponse {
  if (typeof value !== "object" || value === null || !("items" in value) || !Array.isArray(value.items)) {
    return false;
  }
  return (
    "source" in value &&
    typeof value.source === "string" &&
    "sourceUrl" in value &&
    typeof value.sourceUrl === "string" &&
    "updatedAt" in value &&
    (value.updatedAt === null || typeof value.updatedAt === "string") &&
    value.items.every((item) =>
      typeof item === "object" &&
      item !== null &&
      "title" in item &&
      typeof item.title === "string" &&
      "url" in item &&
      typeof item.url === "string" &&
      "publishedAt" in item &&
      typeof item.publishedAt === "string" &&
      "categories" in item &&
      Array.isArray(item.categories) &&
      item.categories.every((category: unknown) => category === "zos" || category === "storage" || category === "networking")
    )
  );
}

const topicLabels: Record<Topic, string> = {
  zos: "z/OS",
  storage: "Storage",
  networking: "Networking",
};

const topicFilters: { id: TopicFilter; label: string }[] = [
  { id: "all", label: "All resources" },
  { id: "zos", label: "z/OS" },
  { id: "storage", label: "Storage" },
  { id: "networking", label: "Networking" },
];

const resources: Resource[] = [
  {
    title: "IBM Z Xplore",
    description: "Free, hands-on IBM Z challenges covering datasets, JCL, Python, USS, security, and more.",
    url: "https://www.ibm.com/products/z/resources/zxplore",
    publisher: "IBM",
    topics: ["zos"],
  },
  {
    title: "IBM Training",
    description: "Browse IBM courses, learning paths, certifications, and technical events.",
    url: "https://www.ibm.com/training/",
    publisher: "IBM",
    topics: ["zos", "storage", "networking"],
  },
  {
    title: "z/OS documentation",
    description: "IBM product documentation, manuals, and release-specific information for z/OS.",
    url: "https://www.ibm.com/docs/en/zos",
    publisher: "IBM",
    topics: ["zos", "networking"],
  },
  {
    title: "z/OS Communications Server",
    description: "IBM documentation for TCP/IP, SNA, networking, and communications services on z/OS.",
    url: "https://www.ibm.com/docs/en/zos/3.2.0?topic=zos-communications-server",
    publisher: "IBM",
    topics: ["zos", "networking"],
  },
  {
    title: "IBM Z publications",
    description: "Technical guides and implementation references from IBM Redbooks.",
    url: "https://www.redbooks.ibm.com/domains/zsystems",
    publisher: "IBM",
    topics: ["zos", "networking"],
  },
  {
    title: "IBM Storage DS8000 documentation",
    description: "Product documentation for IBM DS8000 enterprise storage systems.",
    url: "https://www.ibm.com/docs/en/ds8000",
    publisher: "IBM",
    topics: ["storage"],
  },
  {
    title: "IBM Storage publications",
    description: "Browse IBM Redbooks material across storage hardware and solutions.",
    url: "https://www.redbooks.ibm.com/domains/storagehardware",
    publisher: "IBM",
    topics: ["storage"],
  },
  {
    title: "DS8000 technical resources",
    description: "IBM Redbooks guides, updates, and learning material for DS8000.",
    url: "https://www.redbooks.ibm.com/feature/ds8000",
    publisher: "IBM",
    topics: ["storage"],
  },
  {
    title: "FlashSystem resources",
    description: "IBM Redbooks publications and technical material for FlashSystem.",
    url: "https://www.redbooks.ibm.com/feature/flashsystem",
    publisher: "IBM",
    topics: ["storage"],
  },
  {
    title: "TCP/IP publications",
    description: "Search IBM Redbooks for mainframe TCP/IP and network implementation guides.",
    url: "https://www.redbooks.ibm.com/search?query=TCP%2FIP",
    publisher: "IBM",
    topics: ["zos", "networking"],
  },
  {
    title: "Open Mainframe Project",
    description: "Open-source projects, community programs, and educational initiatives for mainframe.",
    url: "https://openmainframeproject.org/",
    publisher: "Community",
    topics: ["zos", "networking"],
  },
  {
    title: "Zowe documentation",
    description: "Community documentation for open-source tools that help work with z/OS.",
    url: "https://docs.zowe.org/",
    publisher: "Community",
    topics: ["zos", "networking"],
  },
];

const coreModules: CoreModule[] = [
  {
    title: "JCL Fundamentals",
    description: "Understand JOB, EXEC, and DD statements and read a simple batch job.",
    slug: "jcl-fundamentals",
  },
  {
    title: "Understanding JES2",
    description: "Learn the batch job lifecycle, output handling, and safe first steps for troubleshooting.",
    slug: "jes2-essentials",
  },
  {
    title: "TSO/ISPF Essentials",
    description: "Get oriented with the interactive z/OS environment, data sets, and ISPF editor.",
    slug: "tso-ispf",
  },
];

function LearningHub() {
  const router = useRouter();
  const [filter, setFilter] = useState<TopicFilter>("all");
  const [search, setSearch] = useState("");
  const [updates, setUpdates] = useState<UpdatesResponse | null>(null);
  const [loadingUpdates, setLoadingUpdates] = useState(true);
  const [updatesError, setUpdatesError] = useState("");

  const loadUpdates = useCallback(async () => {
    setLoadingUpdates(true);
    setUpdatesError("");
    try {
      const response = await fetch("/api/learning/updates", { cache: "no-store" });
      const result: unknown = await response.json();
      if (!response.ok) {
        const detail = typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
          ? result.error
          : "Learning updates are unavailable.";
        throw new Error(detail);
      }
      if (!isUpdatesResponse(result)) throw new Error("The learning updates feed returned an unexpected response.");
      setUpdates(result);
    } catch (reason) {
      setUpdatesError(reason instanceof Error ? reason.message : "Learning updates are unavailable.");
    } finally {
      setLoadingUpdates(false);
    }
  }, []);

  useEffect(() => {
    void loadUpdates();
  }, [loadUpdates]);

  const visibleResources = useMemo(() => resources.filter((resource) => {
    const matchesTopic = filter === "all" || resource.topics.includes(filter);
    const matchesSearch = `${resource.title} ${resource.description} ${resource.publisher} ${resource.topics.join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchesTopic && matchesSearch;
  }), [filter, search]);

  const visibleUpdates = useMemo(() => updates?.items.filter((item) => {
    if (filter === "all") return true;
    return item.categories.includes(filter);
  }).slice(0, 9) ?? [], [filter, updates]);

  return (
    <main className="learning-hub">
      <header className="learning-hub-header">
        <button className="lesson-back" onClick={() => router.push("/")}>
          <ArrowLeft size={15} /> Dashboard
        </button>
        <div className="learning-hub-brand"><BookOpen size={16} /> ZSYSPRO HUB / LEARNING</div>
      </header>

      <div className="learning-hub-content">
        <section className="learning-hub-hero">
          <div className="learning-hub-eyebrow">LEARN FROM TRUSTED SOURCES</div>
          <h1>z/OS, storage &amp; networking</h1>
          <p>Explore IBM learning, product documentation, technical guides, and community resources in one place.</p>
        </section>

        <section className="learning-updates-section" aria-labelledby="learning-updates-title">
          <div className="learning-section-heading">
            <div>
              <div className="learning-hub-eyebrow">LIVE LEARNING UPDATES</div>
              <h2 id="learning-updates-title">Latest from IBM Redbooks</h2>
              <p>Recent technical publications from IBM, refreshed from its public RSS feed.</p>
            </div>
            <button className="learning-refresh" onClick={() => void loadUpdates()} disabled={loadingUpdates}>
              {loadingUpdates ? <LoaderCircle size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              Refresh
            </button>
          </div>

          {updatesError && <p className="learning-error" role="alert">{updatesError}</p>}
          {loadingUpdates && !updates && (
            <div className="learning-feed-status"><LoaderCircle size={17} className="animate-spin" /> Loading latest publications…</div>
          )}
          {updates && (
            <>
              <p className="learning-feed-meta">
                Feed last updated {updates.updatedAt ? new Date(updates.updatedAt).toLocaleString() : "recently"} · cached for up to 15 minutes
              </p>
              <div className="learning-updates-grid">
                {visibleUpdates.map((item) => (
                  <a className="learning-update-card" href={item.url} key={item.url} target="_blank" rel="noopener noreferrer">
                    <span className="learning-update-date">{new Date(item.publishedAt).toLocaleDateString()}</span>
                    <h3>{item.title}</h3>
                    <div className="learning-update-footer">
                      <span>{item.categories.map((category) => topicLabels[category]).join(" · ") || "IBM Z"}</span>
                      <ArrowUpRight size={15} />
                    </div>
                  </a>
                ))}
                {visibleUpdates.length === 0 && !loadingUpdates && (
                  <p className="learning-feed-empty">No recent updates match this category. Try another filter or view the full feed.</p>
                )}
              </div>
              <a className="learning-feed-link" href={updates.sourceUrl} target="_blank" rel="noopener noreferrer">
                Open the IBM Redbooks RSS feed <ExternalLink size={13} />
              </a>
            </>
          )}
        </section>

        <section className="learning-resources-section" aria-labelledby="core-modules-title">
          <div className="learning-section-heading">
            <div>
              <div className="learning-hub-eyebrow">YOUR Z/OS MODULES</div>
              <h2 id="core-modules-title">Start with the essentials</h2>
              <p>Short introductory modules from ZSYSPRO HUB.</p>
            </div>
          </div>
          <div className="learning-resource-grid">
            {coreModules.map((module) => (
              <Card className="learning-resource-card" key={module.slug}>
                <div className="learning-resource-meta"><span>ZSYSPRO HUB</span><span className="learning-topic-chip">z/OS</span></div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <button className="learning-module-link" onClick={() => router.push(`/learning/${module.slug}`)}>
                  Open module <ArrowUpRight size={14} />
                </button>
              </Card>
            ))}
          </div>
        </section>

        <section className="learning-resources-section" aria-labelledby="resource-directory-title">
          <div className="learning-section-heading">
            <div>
              <div className="learning-hub-eyebrow">CURATED RESOURCE DIRECTORY</div>
              <h2 id="resource-directory-title">Learning links</h2>
              <p>Official IBM references and selected mainframe community resources.</p>
            </div>
          </div>

          <div className="learning-resource-controls">
            <div className="learning-resource-filters" role="group" aria-label="Filter learning topics">
              {topicFilters.map((topic) => (
                <button
                  aria-pressed={filter === topic.id}
                  className={filter === topic.id ? "learning-filter learning-filter-active" : "learning-filter"}
                  key={topic.id}
                  onClick={() => setFilter(topic.id)}
                >
                  {topic.label}
                </button>
              ))}
            </div>
            <label className="learning-search">
              <Search size={15} />
              <input
                aria-label="Search learning links"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search resources…"
                value={search}
              />
            </label>
          </div>

          <div className="learning-resource-grid">
            {visibleResources.map((resource) => (
              <Card className="learning-resource-card" key={resource.title}>
                <div className="learning-resource-meta">
                  <span>{resource.publisher}</span>
                  {resource.topics.map((topic) => <span className="learning-topic-chip" key={topic}>{topicLabels[topic]}</span>)}
                </div>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <a href={resource.url} target="_blank" rel="noopener noreferrer">
                  Explore resource <ExternalLink size={13} />
                </a>
              </Card>
            ))}
            {visibleResources.length === 0 && <p className="learning-feed-empty">No resources match your search.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LearningPage() {
  return <AuthGate><LearningHub /></AuthGate>;
}
