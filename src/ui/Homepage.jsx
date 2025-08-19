import { useState, useRef, useEffect } from "react";
import { Paperclip, Send, Mic, Loader2 } from "lucide-react";
import { ResponseProvider, useApi } from "./Auth";

function Homepage() {
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);

  return (
    <ResponseProvider prompt={currentPrompt}>
      <SearchInterface
        onNewSearch={setCurrentPrompt}
        searchHistory={searchHistory}
        setSearchHistory={setSearchHistory}
      />
    </ResponseProvider>
  );
}

// Search interface component that uses the API context
function SearchInterface({ onNewSearch, searchHistory, setSearchHistory }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const fileInputRef = useRef(null);

  // Get API response and loading state
  const { res, isLoading } = useApi();

  useEffect(() => {
    // Listen for history item clicks from sidebar
    const handleHistorySearch = (event) => {
      const { query } = event.detail;
      setSearchQuery(query);
      handleSend(query);
    };

    const handleNewChat = () => {
      setShowResults(false);
      setSearchQuery("");
      setSelectedFile(null);
      onNewSearch("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };

    // Add event listeners
    window.addEventListener("historySearchSelected", handleHistorySearch);
    window.addEventListener("resetToNewChat", handleNewChat);

    // Cleanup event listeners
    return () => {
      window.removeEventListener("historySearchSelected", handleHistorySearch);
      window.removeEventListener("resetToNewChat", handleNewChat);
    };
  }, [onNewSearch]);

  function handleKeyPress(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSend(query = searchQuery) {
    if (query.trim()) {
      console.log("Searching for:", query);

      // Add to search history
      const newSearch = {
        id: Date.now(),
        query: query,
        timestamp: new Date().toISOString(),
      };

      const updatedHistory = [newSearch, ...searchHistory];
      setSearchHistory(updatedHistory);

      // Notify AppLayout of the search history update
      window.dispatchEvent(
        new CustomEvent("searchHistoryUpdated", {
          detail: { searchHistory: updatedHistory },
        })
      );

      // Trigger new API call
      onNewSearch(query);
      setShowResults(true);
    }

    if (selectedFile) {
      console.log("File selected:", selectedFile);
      // TODO: Handle file upload integration
    }

    // Reset form
    setSearchQuery("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    setSelectedFile(file);
    console.log("File selected:", file);
  }

  function handlePaperClick() {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      console.log("File input ref issue");
    }
  }

  function handleNewSearch() {
    setShowResults(false);
    onNewSearch("");
  }

  // Extract response text from Gemini API response
  const getResponseText = (response) => {
    return (
      response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response received"
    );
  };

  return (
    <div className="flex-1 h-full bg-background">
      <div className="flex flex-col h-full">
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {!showResults ? (
            // Welcome Screen
            <div className="flex flex-col items-center justify-center h-full text-center">
              <h2 className="text-2xl font-semibold mb-2">
                What can I help with?
              </h2>
              <p className="text-muted-foreground max-w-md mb-8">
                Start a conversation by typing your question or message below.
              </p>

              {/* New Search Button */}
              <button
                onClick={handleNewSearch}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/80 transition-colors mb-8"
              >
                Start New Chat
              </button>

              {/* Recent Searches */}
              {searchHistory.length > 0 && (
                <div className="w-full max-w-md">
                  <h3 className="text-lg font-medium mb-3">Recent Searches</h3>
                  <div className="space-y-2">
                    {searchHistory.slice(0, 3).map((search) => (
                      <button
                        key={search.id}
                        onClick={() => {
                          setSearchQuery(search.query);
                          handleSend(search.query);
                        }}
                        className="w-full text-left p-3 bg-card hover:bg-accent rounded-lg transition-colors"
                      >
                        {search.query}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Results Screen
            <div className="max-w-4xl mx-auto">
              {/* New Search Button in Results */}
              <div className="mb-6 flex justify-end">
                <button
                  onClick={handleNewSearch}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/80 transition-colors"
                >
                  New Search
                </button>
              </div>

              {/* Current Query Display */}
              {searchHistory.length > 0 && (
                <div className="mb-6 p-4 bg-card rounded-lg">
                  <h3 className="text-lg font-medium mb-2">Your Question:</h3>
                  <p className="text-muted-foreground">
                    {searchHistory[0]?.query}
                  </p>
                </div>
              )}

              {/* Loading State */}
              {isLoading && (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">
                    Searching...
                  </span>
                </div>
              )}

              {/* Results */}
              {!isLoading && res && (
                <div className="bg-card rounded-lg p-6">
                  <h3 className="text-lg font-medium mb-4">Response:</h3>
                  <div className="prose prose-invert max-w-none">
                    <p className="leading-relaxed whitespace-pre-wrap">
                      {getResponseText(res)}
                    </p>
                  </div>
                </div>
              )}

              {/* Error State */}
              {!isLoading && !res && showResults && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6">
                  <p className="text-destructive">
                    Sorry, there was an error processing your request. Please
                    try again.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search Input - Always at bottom */}
        <div className="p-4 border-t border-border bg-background">
          <div className="max-w-4xl mx-auto">
            <div className="relative bg-card rounded-2xl border border-border">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask anything..."
                className="w-full pl-4 pr-52 py-3 bg-transparent placeholder-muted-foreground focus:outline-none rounded-2xl focus:ring-2 focus:ring-primary/20"
                disabled={isLoading}
              />

              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  onClick={handlePaperClick}
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-colors"
                  disabled={isLoading}
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                <button
                  onClick={() => handleSend(searchQuery)}
                  disabled={!searchQuery.trim() || isLoading}
                  className="p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/80 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>

                <button
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-colors"
                  disabled={isLoading}
                >
                  <Mic className="w-5 h-5" />
                </button>
              </div>

              {/* File indicator */}
              {selectedFile && (
                <div className="absolute left-4 bottom-full mb-2 px-3 py-1 bg-card border border-border rounded-lg text-sm">
                  File: {selectedFile.name}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Homepage;
