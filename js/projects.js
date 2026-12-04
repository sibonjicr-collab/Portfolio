
// Create a single repository card
function createProjectCard(repository) {
    const card = document.createElement("article");
    card.classList.add("project-card");

    // Repository name
    const title = document.createElement("h3");
    title.textContent = repository.name;

    // Repository description
    const description = document.createElement("p");
    description.textContent =
        repository.description || "No description available.";

    // Repository information
    const tags = document.createElement("div");
    tags.classList.add("project-tags");

    const language = document.createElement("span");
    language.textContent = repository.language || "Unknown";

    const stars = document.createElement("span");
    stars.textContent = `★ ${repository.stargazers_count} Stars`;

    const forks = document.createElement("span");
    forks.textContent = `${repository.forks_count} Forks`;

    tags.append(language, stars, forks);

    // GitHub repository link
    const link = document.createElement("a");
    link.classList.add("project-link");
    link.textContent = "View on GitHub";
    link.href = repository.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    // Assemble project card
    card.append(title, description, tags, link);

    return card;
}

// Render all repositories
export function renderProjects(repositories) {
    const container = document.getElementById(
        "github-projects-grid"
    );

    container.replaceChildren();

    const fragment = document.createDocumentFragment();

    repositories.forEach((repository) => {
        const card = createProjectCard(repository);
        fragment.appendChild(card);
    });

    container.appendChild(fragment);
}
