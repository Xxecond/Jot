import { useMemo } from "react";

function isSameCalendarDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function isWithinPastWeek(createdDate, now) {
  if (Number.isNaN(createdDate.getTime())) return false;
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const sevenDaysAgo = new Date(startOfToday);
  sevenDaysAgo.setDate(startOfToday.getDate() - 7);
  return createdDate >= sevenDaysAgo && createdDate <= now;
}

export default function usePostFilter(
  posts,
  searchTerm,
  settings,
  timeRange = "all",
) {
  return useMemo(() => {
    const term = searchTerm.toLowerCase().replace(/^#/, "");
    const now = new Date();

    const filtered = posts
      .filter((blog) => {
        const titleMatch = blog?.title?.toLowerCase().includes(term);

        const hashtagMatch = blog?.content
          ?.toLowerCase()
          .split(/\s+/)
          .some((w) => w.startsWith("#") && w.slice(1).includes(term));

        if (!(titleMatch || hashtagMatch)) return false;

        if (timeRange === "all") return true;

        const createdDate = new Date(blog?.createdAt);
        if (Number.isNaN(createdDate.getTime())) return false;

        if (timeRange === "today") {
          return isSameCalendarDay(createdDate, now);
        }

        if (timeRange === "week") {
          return isWithinPastWeek(createdDate, now);
        }

        return true;
      })
      .sort((a, b) =>
        settings.sortOrder === "oldest"
          ? new Date(a.createdAt) - new Date(b.createdAt)
          : new Date(b.createdAt) - new Date(a.createdAt),
      );

    return filtered;
  }, [posts, searchTerm, settings.sortOrder, timeRange]);
}