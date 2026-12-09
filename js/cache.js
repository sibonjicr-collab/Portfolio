
// Cache configuration
const CACHE_KEY = "portfolio-github-repositories";
const CACHE_DURATION = 30 * 60 * 1000;

// Read cached repositories
export function getCachedRepositories(
    allowExpired = false
) {
    try {
        const cachedData = localStorage.getItem(CACHE_KEY);

        if (!cachedData) {
            return null;
        }

        const cache = JSON.parse(cachedData);

        if (
            !Array.isArray(cache.repositories) ||
            !Number.isFinite(cache.timestamp)
        ) {
            return null;
        }

        const cacheAge = Date.now() - cache.timestamp;

        if (!allowExpired && cacheAge >= CACHE_DURATION) {
            return null;
        }

        return cache.repositories;

    } catch (error) {
        console.warn("Unable to read cache:", error);
        return null;
    }
}

// Save repositories in localStorage
export function cacheRepositories(repositories) {
    const cache = {
        repositories: repositories,
        timestamp: Date.now()
    };

    try {
        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify(cache)
        );

    } catch (error) {
        console.warn("Unable to save cache:", error);
    }
}
