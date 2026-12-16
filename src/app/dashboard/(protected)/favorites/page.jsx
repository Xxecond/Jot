"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import { BlogCard, SearchBar } from "@/components";
import { Button, ProgressBar } from "@/components/ui";

import { useFav } from "@/contexts/FavoritesContext";
import { useSettings } from "@/contexts/SettingsContext";
import { useGuest } from "@/contexts/GuestContext";
import { useAuth } from "@/contexts/authContext";
import { usePosts } from "@/features/posts/hooks/usePosts";
import usePostFilter from "@/features/posts/hooks/usePostFilter";

export default function Favorites() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showRemoteProgress, setShowRemoteProgress] = useState(false);

  const { favorites, removeFavorite } = useFav();
  const { settings } = useSettings();
  const { isGuest, guestPosts } = useGuest();
  const { user } = useAuth();

  const { posts, loading } = usePosts(isGuest, guestPosts, user);

  // progress handling (same pattern you used everywhere)
  useEffect(() => {
    try {
      const flag =
        typeof window !== "undefined" &&
        sessionStorage.getItem("jotful-progress");

      if (flag === "true" && loading) {
        setShowRemoteProgress(true);
      }
    } catch {}

    if (!loading) {
      try {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("jotful-progress");
        }
      } catch {}

      setShowRemoteProgress(false);
    }
  }, [loading]);

  // filter only favorite posts
  const filtered = usePostFilter(posts, searchTerm, settings).filter((b) =>
    favorites.includes(b._id),
  );

  return (
    <div className="min-h-screen">
      {(loading || showRemoteProgress) && (
        <div className="fixed top-0 min-h-screen flex justify-center items-center bg-white dark:bg-black/90 left-0 w-full z-10">
          <ProgressBar height="h-2" className="w-2/3" />
        </div>
      )}

      <SearchBar setSearchTerm={setSearchTerm} />

      <section className="p-4">
        {filtered.length > 0 ? (
          <div className={`grid grid-cols-1 justify-items-center items-start gap-2 w-full ${filtered.length === 1 ? "lg:grid-cols-1" : "lg:grid-cols-2"}`}>
          {filtered.map((blog) => (
            <BlogCard
              key={blog._id}
              blog={blog}
              hideAction
              actionLabel="Remove"
              variant="warning"
              className="mt-10 mb-0"
              onDelete={() => {
                removeFavorite(blog._id);
              }}
            />
          ))}
          </div>
        ) : (
          <div className="text-center mt-35">
            <p className="pb-3">No favorites yet</p>
            <Button variant="special">
              <Link href="/dashboard/home">Go Home</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
