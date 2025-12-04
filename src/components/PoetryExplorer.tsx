import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import SearchBar from "./SearchBar";
import "../css/App.css";
import PoemTable, { Poem } from "./PoemTable";
import { searchByAuthor, searchByTitle } from "../api/ApiRequests";
import PoemModal from "./PoemModal";

export default function PoetryExplorer() {
    const [searchQuery, setSearchQuery] = useState("Dickinson");
    const [filter, setFilter] = useState<"title" | "author">("author");
    const [poems, setPoems] = useState<Poem[]>([]);

    const [selectedPoem, setSelectedPoem] = useState<Poem | undefined>(undefined);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPoems = async () => {
            // Skip search if query is empty
            if (!searchQuery.trim()) {
                setPoems([]);
                return;
            }

            setLoading(true);
            setError("");

            try {
                // Determine which API call to make
                const apiCall = filter === "author" ? searchByAuthor : searchByTitle;
                const data = await apiCall(searchQuery);

                // Map raw API data to your local Poem interface
                const mapped: Poem[] = data.map((p: any) => ({
                    title: p.title,
                    author: p.author,
                    firstLine: p.lines?.[0] ?? "",
                    lines: p.lines,
                }));

                setPoems(mapped);
            } catch (err: any) {
                console.error("API Search Failed:", err);
                setError("Failed to load poems");
                setPoems([]);
            } finally {
                setLoading(false);
            }
        };

        // Execute the fetch function
        fetchPoems();

        // Dependency Array: Effect runs on mount and whenever query or filter changes
    }, [searchQuery, filter]);


    const openPoem = (poem: Poem) => {
        const cleanPoem: Poem = {
            title: poem.title,
            author: poem.author,
            firstLine: poem.firstLine,
            lines: poem.lines,
        };

        setSelectedPoem(cleanPoem);

        // Use encoded title for safe URL navigation
        const encodedTitle = encodeURIComponent(poem.title);
        navigate(`/poem/${encodedTitle}`);
    }

    function closeModal() {
        setSelectedPoem(undefined); // Clear selected poem state
        navigate("/");
    }

    // -------------------------------------------------------------------------
    // --- Render ---
    // -------------------------------------------------------------------------

    return (
        <>
            <div className="hero-section">
                <div className="header-section">
                    <h2 className="app-title">Poetry Explorer</h2>
                    <p className="app-subtitle">Search for poems by title or author.</p>
                </div>

                <div className="search-bar-wrapper">
                    <SearchBar
                        currentQuery={searchQuery}
                        onQueryChange={setSearchQuery}
                        filter={filter}
                        onFilterChange={setFilter}
                    />

                    {/* Empty search state */}
                    {searchQuery.trim() === "" && !loading && (
                        <div className="empty-state">
                            <div className="empty-emoji">📚</div>
                            <p className="empty-text">
                                Start typing a poem title or author to explore poetry.
                            </p>
                        </div>
                    )}

                </div>
            </div>

            <div className="main-content-scrollable">
                {/* 1. Loading */}
                {loading && (
                    <p style={{ textAlign: "center", marginTop: 40 }}>
                        Loading poems…
                    </p>
                )}

                {/* 2. Error (TRUE API FAILURE) */}
                {!loading && error && (
                    <p style={{ textAlign: "center", marginTop: 40, color: "red" }}>
                        {/* The error state still uses the detailed error message set in the useEffect */}
                        **{error}**
                    </p>
                )}

                {/* 3. No Results (SUCCESSFUL SEARCH, EMPTY ARRAY) */}
                {/* This is the key change: checks for no loading, no error, and zero poems */}
                {!loading && !error && searchQuery.trim() !== "" && poems.length === 0 && (
                    <p style={{ textAlign: "center", marginTop: 40 }}>
                        **No matches found** for "{searchQuery}" by {filter}. Try a different search term.
                    </p>
                )}

                {/* 4. Table results */}
                {!loading && !error && poems.length > 0 && (
                    <div className="fade-in">
                        <PoemTable data={poems} onSelectPoem={openPoem} />
                    </div>
                )}
            </div>

            <Routes>
                <Route
                    path="/poem/:title"
                    element={
                        <PoemModal
                            // Pass the selected poem from state
                            poem={selectedPoem || null}
                            onClose={closeModal}
                        />
                    }
                />
            </Routes>
        </>
    );
}