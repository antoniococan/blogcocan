import { execFileSync } from "node:child_process";
import { getCollection } from "astro:content";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import config from "@/config";
import { getSortedPosts } from "./getSortedPosts";

dayjs.extend(utc);
dayjs.extend(timezone);

/** The time of the last commit, or 0 if there is no git repository. */
function getLastCommit(): number {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cI"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return Date.parse(date.trim()) || 0;
  } catch {
    return 0;
  }
}

async function findLastUpdated(): Promise<string> {
  const posts = getSortedPosts(await getCollection("posts"));
  const changes = posts.map(({ data }) =>
    (data.modDatetime ?? data.pubDatetime).getTime()
  );
  const latest = getLastCommit() || Math.max(0, ...changes);

  return latest > 0
    ? dayjs(latest).tz(config.site.timezone).format("D MMMM YYYY")
    : "";
}

let lastUpdated: Promise<string> | undefined;

/**
 * The day of the last change of the blog, for the footer. It never needs
 * editing by hand, and it is only looked up once for all pages.
 */
export function getLastUpdated(): Promise<string> {
  lastUpdated ??= findLastUpdated();
  return lastUpdated;
}
