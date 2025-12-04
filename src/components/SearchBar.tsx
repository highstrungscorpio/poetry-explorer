import React, { useState, useEffect } from "react"; // 👈 Import useEffect
import { FiSearch } from "react-icons/fi";
import "../css/SearchBar.css";

interface SearchBarProps {
    currentQuery: string;
    onQueryChange: (v: string) => void;
    filter: "title" | "author";
    onFilterChange: (v: "title" | "author") => void;
}

export default function SearchBar({
  currentQuery,
  onQueryChange,
  filter,
  onFilterChange,
}: SearchBarProps) {
    // Local state to hold the immediate input value
    const [localQuery, setLocalQuery] = useState(currentQuery);

    // Set initial local state when the component mounts or parent changes the query externally
    useEffect(() => {
        setLocalQuery(currentQuery);
    }, [currentQuery]);

    // Debouncing logic
    useEffect(() => {
        // Set a delay (e.g., 500ms)
        const delayMs = 500;

        const handler = setTimeout(() => {
            // Only update the parent component's state (which triggers the API call)
            // if the local query is different from the parent's current query.
            if (localQuery !== currentQuery) {
                onQueryChange(localQuery);
            }
        }, delayMs);

        // Cleanup function: If the user types again, clear the previous timeout
        return () => {
            clearTimeout(handler);
        };

        // Debounce effect runs whenever the local query changes
    }, [localQuery, onQueryChange, currentQuery]);


    // Render function uses local state for input
    return (
        <div className="search-container">
            <div className="search-box">
                <FiSearch className="search-icon" />

                <input
                    className="search-input"
                    placeholder="Search…"
                    // Uses local state
                    value={localQuery}
                    // Updates local state immediately on every keystroke
                    onChange={(e) => setLocalQuery(e.target.value)}
                />

                <div className="divider" />

                <select
                    className="search-filter"
                    value={filter}
                    // Filter change is immediate and does not need debouncing
                    onChange={(e) =>
                        onFilterChange(e.target.value as "title" | "author")
                    }
                >
                    <option value="title">Title</option>
                    <option value="author">Author</option>
                </select>
            </div>
        </div>
    );
}