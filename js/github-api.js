
// GitHub API configuration
const GITHUB_USERNAME = "sibonjicr-collab";
const API_BASE_URL = "https://api.github.com";

// Fetch public repositories
export async function fetchRepositories() {
    const url = `${API_BASE_URL}/users/${GITHUB_USERNAME}/repos`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `GitHub API error: ${response.status}`
            );
        }

        const repositories = await response.json();

        return repositories;

    } catch (error) {
        console.error("Failed to fetch repositories:", error);
        throw error;
    }
}
