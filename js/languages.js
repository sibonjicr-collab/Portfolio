
const CACHE_KEY = "portfolio-github-languages";
const CACHE_DURATION = 30 * 60 * 1000;

// Read cached language data
function getCachedLanguages(
    repositoryKey,
    allowExpired = false
) {
    try {
        const storedData = localStorage.getItem(CACHE_KEY);

        if (!storedData) {
            return null;
        }

        const cache = JSON.parse(storedData);

        if (cache.repositoryKey !== repositoryKey) {
            return null;
        }

        if (
            !cache.languages ||
            !Number.isFinite(cache.timestamp)
        ) {
            return null;
        }

        const age = Date.now() - cache.timestamp;

        if (!allowExpired && age >= CACHE_DURATION) {
            return null;
        }

        return cache.languages;

    } catch (error) {
        console.warn("Unable to read language cache:", error);
        return null;
    }
}

// Save language data
function cacheLanguages(languages, repositoryKey) {
    try {
        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
                languages,
                repositoryKey,
                timestamp: Date.now()
            })
        );
    } catch (error) {
        console.warn("Unable to save language cache:", error);
    }
}

// Fetch languages from all repositories
export async function fetchLanguages(
    repositories,
    forceRefresh = false
) {
    const repositoryKey = JSON.stringify(
        repositories.map(repository =>
            `${repository.id}:${repository.pushed_at}`
        ).sort()
    );

    if (!forceRefresh) {
        const cached = getCachedLanguages(repositoryKey);

        if (cached !== null) {
            return cached;
        }
    }

    const languages = {};

    try {
        for (const repository of repositories) {

            const response = await fetch(
                repository.languages_url,
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error(
                    `Language API error: ${response.status}`
                );
            }

            const data = await response.json();

            Object.entries(data).forEach(
                ([language, bytes]) => {
                    languages[language] =
                        (languages[language] || 0) + bytes;
                }
            );
        }

        cacheLanguages(languages, repositoryKey);

        return languages;

    } catch (error) {
        console.warn("Unable to fetch languages:", error);

        const fallback = getCachedLanguages(
            repositoryKey,
            true
        );

        if (fallback !== null) {
            return fallback;
        }

        throw error;
    }
}
