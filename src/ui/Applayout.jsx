import { useState, useEffect } from "react"; // <--- Add useEffect here
import { Menu, X, Clock, MessageSquare, Settings } from "lucide-react";
import Homepage from "./Homepage";

function AppLayout() {
  const [showNav, setShowNav] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);

  const toggleNav = () => {
    setShowNav((prev) => !prev);
  };

  // This function will be called from Homepage when a new search is made
  const handleSearchUpdate = (newSearchHistory) => {
    setSearchHistory(newSearchHistory);
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    // You might want to also clear the search history in Homepage
    // This could be done through a callback or event
  };

  const formatTimeAgo = (timestamp) => {
    const now = Date.now();
    const timeValue =
      typeof timestamp === "string" ? new Date(timestamp).getTime() : timestamp;
    const diff = now - timeValue;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
  };

  const handleHistoryClick = (query) => {
    // Close sidebar on mobile when clicking history item
    if (window.innerWidth < 1024) {
      setShowNav(false);
    }

    // Dispatch a custom event that Homepage can listen to
    window.dispatchEvent(
      new CustomEvent("historySearchSelected", {
        detail: { query },
      })
    );
  };

  // Listen for search updates from Homepage
  useEffect(() => {
    const handleSearchHistoryUpdate = (event) => {
      // It's good practice to check if event.detail and searchHistory exist
      if (event.detail && event.detail.searchHistory) {
        setSearchHistory(event.detail.searchHistory);
      }
    };

    window.addEventListener("searchHistoryUpdated", handleSearchHistoryUpdate);

    return () => {
      window.removeEventListener(
        "searchHistoryUpdated",
        handleSearchHistoryUpdate
      );
    };
  }, []); // Empty dependency array means this effect runs once on mount and cleans up on unmount

  return (
    <div className="h-screen bg-background text-foreground dark flex">
      {/* Sidebar */}
      <div
        className={`
        ${showNav ? "translate-x-0" : "-translate-x-full"}
        fixed inset-y-0 left-0 z-50 w-80 bg-card border-r border-border
        transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
      `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Navigation
          </h2>
          <button
            onClick={toggleNav}
            className="lg:hidden p-2 hover:bg-accent rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="p-4 flex flex-col h-full">
          {/* Navigation Links */}
          <nav className="space-y-2 mb-6">
            <button
              onClick={() => {
                // Dispatch event to reset Homepage
                window.dispatchEvent(new CustomEvent("resetToNewChat"));
                if (window.innerWidth < 1024) {
                  setShowNav(false);
                }
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent rounded-lg transition-colors text-left"
            >
              <MessageSquare className="w-4 h-4" />
              New Chat
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent rounded-lg transition-colors text-left">
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </nav>

          {/* Search History Section */}
          <div className="flex-1 overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium flex items-center gap-2 px-4">
                <Clock className="w-4 h-4" />
                Recent Searches
              </h3>
              {searchHistory.length > 0 && (
                <button
                  onClick={clearSearchHistory}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors px-4"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-1 overflow-y-auto max-h-full px-2">
              {searchHistory.length === 0 ? (
                <div className="px-4 py-8 text-sm text-muted-foreground text-center">
                  No search history yet
                </div>
              ) : (
                searchHistory.map((search) => (
                  <div
                    key={search.id}
                    className="px-4 py-3 text-sm text-muted-foreground rounded-lg hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => handleHistoryClick(search.query)}
                  >
                    <div className="font-medium text-foreground truncate mb-1">
                      {search.query}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatTimeAgo(search.timestamp)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {showNav && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleNav}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Top Header */}
        <div>
          <h1 className="text-xl font-semibold lg:hidden">AI Search</h1>
        </div>

        {/* Homepage Component - Completely separate */}
        <div className="flex-1 overflow-hidden">
          <Homepage />
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
