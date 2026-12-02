"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The dialog and its index load on first use (or when the search button is hovered/focused),
// keeping ~700KB of destination data out of every page's initial JavaScript.
const loadDialog = () => import("./SearchDialog");
const SearchDialog = dynamic(loadDialog, { ssr: false });

/** Start downloading the search dialog and its index ahead of an open. Safe to call often. */
export function warmSearch() {
  loadDialog().then((m) => m.loadSearchIndex().catch(() => {}));
}

/** Ctrl/⌘K search over learning regions, destinations, attractions and categories. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  useEffect(() => {
    const show = () => {
      setUsed(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("open-search", show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-search", show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return used ? <SearchDialog open={open} onClose={() => setOpen(false)} /> : null;
}
