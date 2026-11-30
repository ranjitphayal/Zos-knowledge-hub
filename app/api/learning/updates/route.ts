import { NextResponse } from "next/server";

export const revalidate = 900;

const feedUrl = "https://www.redbooks.ibm.com/rss/all.xml";
const relevantTopics = [
  { id: "zos", pattern: /\bz\/?os\b|\bmainframe\b|\bibm z\b|\bjes2\b|\bjcl\b|\btso\b|\bispf\b|\bracf\b|\bcics\b|\bdb2\b|\bzsecure\b/i },
  { id: "storage", pattern: /\bstorage\b|\bds8000\b|\bflashsystem\b|\bts7700\b|\bfibre channel\b|\btape\b|\bsan\b/i },
  { id: "networking", pattern: /\bnetwork(?:ing)?\b|\btcp\/?ip\b|\bcommunications server\b|\bb-type\b|\bvtam\b|\bsysplex distributor\b/i },
] as const;

function decodeXmlText(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, code: string) => {
      if (code.toLowerCase().startsWith("#x")) {
        const point = Number.parseInt(code.slice(2), 16);
        return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
      }
      if (code.startsWith("#")) {
        const point = Number.parseInt(code.slice(1), 10);
        return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
      }
      return {
        amp: "&",
        lt: "<",
        gt: ">",
        quot: '"',
        apos: "'",
      }[code.toLowerCase()] ?? entity;
    })
    .trim();
}

function readTag(xml: string, tag: string) {
  const match = xml.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeXmlText(match[1]) : "";
}

export async function GET() {
  try {
    const response = await fetch(feedUrl, {
      headers: { Accept: "application/rss+xml, application/xml" },
      next: { revalidate },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "IBM Redbooks learning updates are temporarily unavailable." }, { status: 502 });
    }

    const xml = await response.text();
    const lastUpdated = readTag(xml, "lastBuildDate");
    const buildDate = new Date(lastUpdated);
    if (
      !/<rss\b/i.test(xml) ||
      readTag(xml, "title") !== "IBM Redbooks" ||
      Number.isNaN(buildDate.getTime())
    ) {
      return NextResponse.json({ error: "IBM Redbooks returned an invalid learning updates feed." }, { status: 502 });
    }

    const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]
      .map(([, item]) => {
        const title = readTag(item, "title");
        const link = readTag(item, "link");
        const publishedAt = readTag(item, "pubDate");
        const categories = relevantTopics
          .filter(({ pattern }) => pattern.test(title))
          .map(({ id }) => id);
        let url: URL;
        try {
          url = new URL(link);
        } catch {
          return null;
        }
        const publishedDate = new Date(publishedAt);
        if (
          !title ||
          url.protocol !== "https:" ||
          url.hostname !== "www.redbooks.ibm.com" ||
          Number.isNaN(publishedDate.getTime())
        ) {
          return null;
        }

        return { title, url: url.toString(), publishedAt: publishedDate.toISOString(), categories };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .slice(0, 20);

    return NextResponse.json({
      source: "IBM Redbooks",
      sourceUrl: feedUrl,
      updatedAt: buildDate.toISOString(),
      items,
    });
  } catch {
    return NextResponse.json({ error: "Could not load IBM Redbooks learning updates. Please try again later." }, { status: 502 });
  }
}
