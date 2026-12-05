
// Extract available repository languages
export function getLanguages(repositories) {
    const languages = repositories
        .map((repository) => repository.language)
        .filter(Boolean);

    return [...new Set(languages)].sort();
}

// Search, filter and sort repositories
export function filterRepositories(
    repositories,
    searchTerm,
    selectedLanguage,
    sortBy
) {
    const query = searchTerm.trim().toLowerCase();

    const filteredRepositories = repositories.filter(
        (repository) => {
            const name = repository.name.toLowerCase();

            const description =
                (repository.description || "").toLowerCase();

            const matchesSearch =
                name.includes(query) ||
                description.includes(query);

            const matchesLanguage =
                selectedLanguage === "all" ||
                repository.language === selectedLanguage;

            return matchesSearch && matchesLanguage;
        }
    );

    // Sort filtered repositories
    switch (sortBy) {
        case "stars":
            filteredRepositories.sort(
                (a, b) =>
                    b.stargazers_count - a.stargazers_count
            );
            break;

        case "updated":
            filteredRepositories.sort(
                (a, b) =>
                    new Date(b.updated_at) -
                    new Date(a.updated_at)
            );
            break;

        case "name":
        default:
            filteredRepositories.sort(
                (a, b) => a.name.localeCompare(b.name)
            );
    }

    return filteredRepositories;
}
