"use client";
import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components";
import Profile from "@/components/Profile";
import { useFolders } from "@/contexts/FolderContext";

const HEADINGS = {
  "/dashboard/home": "Jot",
  "/dashboard/create": "New Jot",
  "/dashboard/settings": "Settings",
  "/dashboard/favorites": "Favorites",
};

export default function Header() {
  const pathname = usePathname() ?? "";
  const { folders } = useFolders();

  const getPageName = (path) => {
    if (HEADINGS[path]) return HEADINGS[path];
    if (path.startsWith("/dashboard/edit") || path.includes("/edit/")) {
      return "Edit Jot";
    }
    if (path.startsWith("/dashboard/folder/")) {
      const id = path.split("/dashboard/folder/")[1];
      const folder = folders.find((f) => String(f.id) === id);
      return folder ? folder.name : "Folder";
    }
    return "Page";
  };

  const pageName = getPageName(pathname);

  return (
    <header className="fixed top-0 z-50 w-full bg-cyan-600 py-3 text-white dark:bg-cyan-950 dark:text-cyan-50 xl:py-4">
      {/* Mobile Layout */}
      <div className="absolute -left-4 top-0 lg:hidden">
        <Navbar first="icon" pathname={pathname} />
      </div>

      {/* Desktop Layout */}
      <div className="absolute right-3 top-1 hidden translate-y-1/2 items-center gap-4 lg:flex">
        <Navbar second="plain" pathname={pathname} />
      </div>

      {/* Title */}
      <div className="text-center lg:flex md:pl-5 lg:text-left">
        <div className="hidden lg:flex">
          <Profile />
        </div>
        <h1 className="text-xl font-semibold tracking-wide md:pl-10 md:text-2xl xl:text-3xl">
          {pageName}
        </h1>
      </div>
    </header>
  );
}