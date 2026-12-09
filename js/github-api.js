
import {
    getCachedRepositories,
    cacheRepositories
} from "./cache.js";

const GITHUB_USERNAME = "sibonjicr-collab";
const API_BASE_URL = "https://api.github.com";
const PER_PAGE = 100;

// Fetch repositories from all API pages
async function fetchAllRepositories() {
    const repositories = [];

    let page = 1;
    let hasMorePages = true;

    while (hasMorePages) {
        const url =
            `${API_BASE_URL}/users/${GITHUB_USERNAME}/repos` +
            `?per_page=${PER_PAGE}&page=${page}`;

        const response = await fetch(url, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(
                `GitHub API error: ${response.status}`
            );
        }

        const pageRepositories = await response.json();

        repositories.push(...pageRepositories);

        const linkHeader = response.headers.get("Link");

        hasMorePages = Boolean(
            linkHeader && linkHeader.includes('rel="next"')
        );

        page++;
    }

    return repositories;
}

// Load repositories from cache or GitHub API
export async function fetchRepositories(
    forceRefresh = false
) {
    if (!forceRefresh) {
        const cachedRepositories = getCachedRepositories();

        if (cachedRepositories !== null) {
            return {
                repositories: cachedRepositories,
                source: "cache"
            };
        }
    }

    try {
        const repositories = await fetchAllRepositories();

        cacheRepositories(repositories);

        return {
            repositories: repositories,
            source: "api"
        };

    } catch (error) {
        const fallback = getCachedRepositories(true);

        if (fallback !== null) {
            console.warn(
                "API unavailable. Using cached data.",
                error
            );

            return {
                repositories: fallback,
                source: "fallback"
            };
        }

        throw error;
    }
}
