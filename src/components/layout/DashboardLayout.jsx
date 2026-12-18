
"use client";

import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const touchStartX = useRef(null);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const openSidebar = () => {
    setSidebarOpen(true);
  };

  // Lock background scroll and support Escape / swipe gestures.
  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    };

    const handleTouchStart = (event) => {
      if (event.touches.length !== 1) return;

      const startX = event.touches[0].clientX;

      // Only track gestures starting within the sidebar.
      if (startX <= 280) {
        touchStartX.current = startX;
      } else {
        touchStartX.current = null;
      }
    };

    const handleTouchEnd = (event) => {
      if (touchStartX.current === null) return;

      const endX = event.changedTouches[0].clientX;
      const difference = touchStartX.current - endX;

      if (difference > 60) {
        closeSidebar();
      }

      touchStartX.current = null;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    window.addEventListener("touchend", handleTouchEnd, {
      passive: true,
    });

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);

      touchStartX.current = null;
    };
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen bg-[#fafafa]">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* SIDEBAR */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1">
        {/* MOBILE HEADER */}
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-gray-200 bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={openSidebar}
            className="rounded-lg border border-gray-200 p-2 transition hover:bg-gray-50"
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
          >
            <Menu size={21} />
          </button>

          <h2 className="text-lg font-bold">
            Creators
            <span className="text-gray-400">.app</span>
          </h2>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
