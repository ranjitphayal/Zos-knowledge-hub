"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, ExternalLink, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { Card } from "@/components/ui/card";

type Topic = "zos" | "storage" | "networking";
type ResourceAccess = "cc-by-4.0" | "apache-2.0" | "free-learning" | "public-documentation" | "public-guides" | "access-varies";
type TopicFilter = "all" | "open" | Topic;

type Resource = {
  title: string;
  description: string;
  url: string;
  publisher: "IBM" | "Community" | "Open Mainframe Project" | "Zowe" | "GitHub";
  topics: Topic[];
  access: ResourceAccess;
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

const accessLabels: Record<ResourceAccess, string> = {
  "cc-by-4.0": "Open license: CC BY 4.0",
  "apache-2.0": "Open license: Apache 2.0",
  "free-learning": "Free learning",
  "public-documentation": "Public documentation",
  "public-guides": "Public technical guides",
  "access-varies": "Access and licenses vary",
};

const topicFilters: { id: TopicFilter; label: string }[] = [
  { id: "all", label: "All resources" },
  { id: "open", label: "Open licensed" },
  { id: "zos", label: "z/OS" },
  { id: "storage", label: "Storage" },
  { id: "networking", label: "Networking" },
];

const resources: Resource[] = [
  {
    title: "IBM Z Xplore",
    description: "Hands-on IBM Z challenges covering datasets, JCL, Python, USS, security, and more.",
    url: "https://www.ibm.com/products/z/resources/zxplore",
    publisher: "IBM",
    topics: ["zos"],
    access: "free-learning",
  },
  {
    title: "IBM Training",
    description: "Browse IBM courses, learning paths, certifications, and technical events; access and pricing vary.",
    url: "https://www.ibm.com/training/",
    publisher: "IBM",
    topics: ["zos", "storage", "networking"],
    access: "access-varies",
  },
  {
    title: "z/OS 3.2 documentation",
    description: "IBM product documentation, manuals, and release-specific information for z/OS 3.2.",
    url: "https://www.ibm.com/docs/en/zos/3.2.0",
    publisher: "IBM",
    topics: ["zos", "networking"],
    access: "public-documentation",
  },
  {
    title: "z/OS Communications Server",
    description: "IBM documentation for TCP/IP, SNA, networking, and communications services on z/OS.",
    url: "https://www.ibm.com/docs/en/zos/3.2.0?topic=zos-communications-server",
    publisher: "IBM",
    topics: ["zos", "networking"],
    access: "public-documentation",
  },
  {
    title: "IBM Z publications",
    description: "Technical guides and implementation references from IBM Redbooks.",
    url: "https://www.redbooks.ibm.com/domains/zsystems",
    publisher: "IBM",
    topics: ["zos", "networking"],
    access: "public-guides",
  },
  {
    title: "IBM Storage DS8000 documentation",
    description: "Product documentation for IBM DS8000 enterprise storage systems.",
    url: "https://www.ibm.com/docs/en/ds8000",
    publisher: "IBM",
    topics: ["storage"],
    access: "public-documentation",
  },
  {
    title: "IBM Storage publications",
    description: "Browse IBM Redbooks material across storage hardware and solutions.",
    url: "https://www.redbooks.ibm.com/domains/storagehardware",
    publisher: "IBM",
    topics: ["storage"],
    access: "public-guides",
  },
  {
    title: "DS8000 technical resources",
    description: "IBM Redbooks guides, updates, and learning material for DS8000.",
    url: "https://www.redbooks.ibm.com/feature/ds8000",
    publisher: "IBM",
    topics: ["storage"],
    access: "public-guides",
  },
  {
    title: "FlashSystem resources",
    description: "IBM Redbooks publications and technical material for FlashSystem.",
    url: "https://www.redbooks.ibm.com/feature/flashsystem",
    publisher: "IBM",
    topics: ["storage"],
    access: "public-guides",
  },
  {
    title: "TCP/IP publications",
    description: "Search IBM Redbooks for mainframe TCP/IP and network implementation guides.",
    url: "https://www.redbooks.ibm.com/search?query=TCP%2FIP",
    publisher: "IBM",
    topics: ["zos", "networking"],
    access: "public-guides",
  },
  {
    title: "Open Mainframe Project",
    description: "Open-source projects, community programs, and educational initiatives for mainframe.",
    url: "https://openmainframeproject.org/",
    publisher: "Community",
    topics: ["zos", "networking"],
    access: "access-varies",
  },
  {
    title: "Zowe documentation",
    description: "Open-licensed documentation for Zowe tools and working with z/OS.",
    url: "https://docs.zowe.org/",
    publisher: "Zowe",
    topics: ["zos", "networking"],
    access: "cc-by-4.0",
  },
  {
    title: "Mainframe Open Education",
    description: "Community-authored learning paths covering mainframe fundamentals, z/OS, roles, and career development.",
    url: "https://open-mainframe-project.gitbook.io/mainframe-open-education-project/",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "cc-by-4.0",
  },
  {
    title: "Mainframe fundamentals",
    description: "An introduction to modern mainframes, architecture, core components, and how the platform works.",
    url: "https://open-mainframe-project.gitbook.io/mainframe-open-education-project/what-is-a-mainframe-today",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "cc-by-4.0",
  },
  {
    title: "z/OS Mainframe Practitioner learning path",
    description: "A guided starting point for z/OS and system administration; linked certificate courses may require enrollment or payment.",
    url: "https://open-mainframe-project.gitbook.io/mainframe-open-education-project/foundational-technology/z-os-mainframe-practitioner",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "access-varies",
  },
  {
    title: "COBOL Course 1: Getting Started",
    description: "Start the Open Mainframe Project's hands-on COBOL course for z/OS.",
    url: "https://github.com/openmainframeproject/cobol-programming-course/tree/master/COBOL%20Programming%20Course%20%231%20-%20Getting%20Started",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "cc-by-4.0",
  },
  {
    title: "COBOL Course 2: Learning COBOL",
    description: "Continue with the second course book and its COBOL programming exercises.",
    url: "https://github.com/openmainframeproject/cobol-programming-course/tree/master/COBOL%20Programming%20Course%20%232%20-%20Learning%20COBOL",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "cc-by-4.0",
  },
  {
    title: "COBOL Course 3: Advanced Topics",
    description: "Explore advanced COBOL topics in the third course book.",
    url: "https://github.com/openmainframeproject/cobol-programming-course/tree/master/COBOL%20Programming%20Course%20%233%20-%20Advanced%20Topics",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "cc-by-4.0",
  },
  {
    title: "COBOL Course 4: Testing",
    description: "Learn COBOL testing concepts and exercises in the fourth course book.",
    url: "https://github.com/openmainframeproject/cobol-programming-course/tree/master/COBOL%20Programming%20Course%20%234%20-%20Testing",
    publisher: "Open Mainframe Project",
    topics: ["zos"],
    access: "cc-by-4.0",
  },
  {
    title: "IBM Education Assistant for z/OS",
    description: "IBM learning modules with presentations and demonstrations covering z/OS functions and tasks.",
    url: "https://github.com/IBM/IBM-Z-zOS/tree/main/zOS-Education",
    publisher: "IBM",
    topics: ["zos", "storage", "networking"],
    access: "apache-2.0",
  },
  {
    title: "z/OS 3.2 Education modules",
    description: "Release-specific IBM Education Assistant modules for z/OS 3.2.",
    url: "https://github.com/IBM/IBM-Z-zOS/tree/main/zOS-Education/zOS-3.2-Education",
    publisher: "IBM",
    topics: ["zos", "storage", "networking"],
    access: "apache-2.0",
  },
  {
    title: "z/OS 3.1 Education modules",
    description: "Release-specific IBM Education Assistant modules for z/OS 3.1.",
    url: "https://github.com/IBM/IBM-Z-zOS/tree/main/zOS-Education/zOS-3.1-Education",
    publisher: "IBM",
    topics: ["zos", "storage", "networking"],
    access: "apache-2.0",
  },
  {
    title: "DFSMS and storage management guides",
    description: "IBM Redbooks search results for DFSMS, data sets, and z/OS storage management.",
    url: "https://www.redbooks.ibm.com/search?query=DFSMS",
    publisher: "IBM",
    topics: ["zos", "storage"],
    access: "public-guides",
  },
  {
    title: "FlashSystem documentation",
    description: "Product documentation for IBM FlashSystem storage systems.",
    url: "https://www.ibm.com/docs/en/flashsystem-5x00",
    publisher: "IBM",
    topics: ["storage"],
    access: "public-documentation",
  },
  {
    title: "Tape storage documentation",
    description: "Product documentation for IBM TS4500 tape library systems.",
    url: "https://www.ibm.com/docs/en/ts4500-tape-library",
    publisher: "IBM",
    topics: ["storage"],
    access: "public-documentation",
  },
  {
    title: "IBM Z networking publications",
    description: "Search IBM Redbooks for networking architecture and implementation guidance.",
    url: "https://www.redbooks.ibm.com/search?query=IBM%20Z%20networking",
    publisher: "IBM",
    topics: ["zos", "networking"],
    access: "public-guides",
  },
  {
    title: "Internet networking standards (RFCs)",
    description: "The RFC Editor's authoritative library of Internet protocol specifications and networking standards.",
    url: "https://www.rfc-editor.org/",
    publisher: "Community",
    topics: ["networking"],
    access: "public-documentation",
  },
  {
    title: "Awesome Mainframes resource index",
    description: "A community-maintained index of mainframe projects and learning resources; each linked project has its own access and license terms.",
    url: "https://github.com/FuzzyMainframes/Awesome-Mainframes",
    publisher: "GitHub",
    topics: ["zos", "storage", "networking"],
    access: "access-varies",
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
    const matchesTopic = filter === "all" ||
      (filter === "open" ? resource.access === "cc-by-4.0" || resource.access === "apache-2.0" : resource.topics.includes(filter));
    const matchesSearch = `${resource.title} ${resource.description} ${resource.publisher} ${resource.topics.join(" ")} ${accessLabels[resource.access]}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchesTopic && matchesSearch;
  }), [filter, search]);

  const visibleUpdates = useMemo(() => updates?.items.filter((item) => {
    if (filter === "all" || filter === "open") return true;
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
          <p>Explore open-licensed courses, hands-on learning, IBM references, and community guides in one place.</p>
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
              <h2 id="resource-directory-title">Courses, guides &amp; references</h2>
              <p>Browse {resources.length} curated resources. Open-license labels identify verified repository licenses; other public links remain under their publishers’ terms.</p>
            </div>
          </div>

          <div className="learning-resource-controls">
            <div className="learning-resource-filters" role="group" aria-label="Filter learning resources">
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
                  <span className="learning-topic-chip">{accessLabels[resource.access]}</span>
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
