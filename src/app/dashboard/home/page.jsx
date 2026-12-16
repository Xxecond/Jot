"use client";

import { useState, useEffect, useMemo } from "react";
import { BlogCard, SearchBar } from "@/components";
import { ProgressBar, Button } from "@/components/ui";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import Modal from "@/components/Modal";
import Link from "next/link";

import { useGuest } from "@/contexts/GuestContext";
import { useSettings } from "@/contexts/SettingsContext";
import { useAuth } from "@/contexts/authContext";

import { usePosts } from "@/features/posts/hooks/usePosts";
import usePostFilter from "@/features/posts/hooks/usePostFilter";

const TABS = [
  { id: "all", label: "All", filterId: "all" },
  { id: "today", label: "Today", filterId: "today" },
  { id: "week", label: "This Week", filterId: "week" },
];

const EMPTY_MESSAGES = {
  all: "No jot yet.",
  today: "No jot yet for today.",
  week: "No jot yet for this week.",
};

export default function Home() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [actionType, setActionType] = useState(null);

  const { isGuest, guestPosts, deleteGuestPost } = useGuest();
  const { settings } = useSettings();
  const { user } = useAuth();

  const { posts, loading, removePost } = usePosts(
    isGuest,
    guestPosts,
    user,
    deleteGuestPost,
  );

  const [showRemoteProgress, setShowRemoteProgress] = useState(false);

  useEffect(() => {
    try {
      const flag =
        typeof window !== "undefined" &&
        sessionStorage.getItem("jotful-progress");
      if (flag === "true" && loading) {
        setShowRemoteProgress(true);
      }
    } catch (e) {}

    if (!loading) {
      try {
        if (typeof window !== "undefined")
          sessionStorage.removeItem("jotful-progress");
      } catch {}
      setShowRemoteProgress(false);
    }
  }, [loading]);

  const allMatching = usePostFilter(posts, searchTerm, settings, "all");
  const todayMatching = usePostFilter(posts, searchTerm, settings, "today");
  const weekMatching = usePostFilter(posts, searchTerm, settings, "week");

  const counts = useMemo(
    () => ({
      all: allMatching.length,
      today: todayMatching.length,
      week: weekMatching.length,
    }),
    [allMatching.length, todayMatching.length, weekMatching.length],
  );

  const filtered = useMemo(() => {
    if (activeTab === "today") return todayMatching;
    if (activeTab === "week") return weekMatching;
    return allMatching;
  }, [activeTab, allMatching, todayMatching, weekMatching]);

  return (
    <div className="min-h-screen">
      {(loading || showRemoteProgress) && (
        <div className="fixed top-0 min-h-screen flex justify-center items-center bg-white dark:bg-black/90 left-0 w-full z-10">
          <ProgressBar height="h-2" className="w-2/3" />
        </div>
      )}
      <SearchBar setSearchTerm={setSearchTerm} />

      <div className="px-4 pt-10 max-w-4xl mx-auto overflow-x-auto">
        <div className="border-b border-b-slate-200 dark:border-b-white overflow-hidden">
          <Table className="min-w-[50px] text-sm">
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-gray-900 hover:bg-slate-50 dark:hover:bg-slate-900">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <TableHead
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      role="button"
                      tabIndex={0}
                      aria-selected={isActive}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveTab(tab.id);
                        }
                      }}
                      className={`px-6 py-4 text-left text-xs font-bold uppercase cursor-pointer select-none transition-colors ${
                        isActive
                          ? "text-cyan-700 dark:text-cyan-400 bg-cyan-50/70 dark:bg-cyan-950/40 border-b-2 border-cyan-600"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      {tab.label} ({counts[tab.id]})
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
          </Table>
        </div>
      </div>

      <section className="px-4 py-6">
        {filtered.length > 0 ? (
          <div className={`grid grid-cols-1 justify-items-center items-start gap-2 w-full ${filtered.length === 1 ? "lg:grid-cols-1" : "lg:grid-cols-2"}`}>
            {filtered.map((blog) => (
              <BlogCard
                key={blog._id}
                blog={blog}
                actionLabel="Delete"
                variant="danger"
                className="my-4"
                onDelete={() => {
                  setSelectedId(blog._id);
                  setActionType("delete");
                  setModalOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center mt-28 gap-4 text-center">
            <p className="text-gray-600 dark:text-gray-300 text-base">
              {EMPTY_MESSAGES[activeTab]}
            </p>
            <Button variant="special">
              <Link href="/dashboard/create">CREATE JOT</Link>
            </Button>
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        message="Are you sure you want to delete this post?"
        onCancel={() => setModalOpen(false)}
        onConfirm={() => {
          removePost(selectedId);
          setModalOpen(false);
        }}
      />
    </div>
  );
}