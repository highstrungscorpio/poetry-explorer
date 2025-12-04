const BASE_URL = "https://poetrydb.org";

/**
 * Searches for poems by the provided author name.
 */
export async function searchByAuthor(author: string) {
    const path = `author/${encodeURIComponent(author)}`;
    return fetchPoemData(path);
}

/**
 * Searches for poems by the provided title.
 */
export async function searchByTitle(title: string) {
    const path = `title/${encodeURIComponent(title)}`;
    return fetchPoemData(path);
}

async function fetchPoemData(path: string) {
    const url = `${BASE_URL}/${path}`;
    const response = await fetch(url);

    if (response.status === 404) {
        return [];
    }

    // Check for other network/server errors
    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();

    // Defensive check in case the API returns a success status but an error payload
    if (data.status && data.status === 404) {
        return [];
    }

    return data;
}