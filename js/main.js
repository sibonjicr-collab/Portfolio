import { fetchRepositories } from "./github-api.js";
import { renderProjects } from "./projects.js";
import { getLanguages, filterRepositories } from "./filters.js";

// Navigation elements
const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");
const navigationLinks = navigation.querySelectorAll("a");

const mobileScreen = window.matchMedia("(max-width: 767px)");

// Update navigation state
function setMenuState(isOpen) {
    navigation.classList.toggle("is-open", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );
}

// Toggle navigation
menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.contains("is-open");

    setMenuState(!isOpen);
});

// Close menu after selecting a link
navigationLinks.forEach((link) => {
    link.addEventListener("click", () => {
        setMenuState(false);
    });
});

// Close menu with Escape key
document.addEventListener("keydown", (event) => {
    if (
        event.key === "Escape" &&
        navigation.classList.contains("is-open")
    ) {
        setMenuState(false);
        menuToggle.focus();
    }
});

// Reset menu when switching screen sizes
mobileScreen.addEventListener("change", () => {
    setMenuState(false);
});

// Enable interactive navigation
document.documentElement.classList.add("js-enabled");

// Store loaded repositories
let allRepositories = [];

// Repository filter elements
const searchInput = document.getElementById(
    "repository-search"
);

const languageFilter = document.getElementById(
    "language-filter"
);

const sortSelect = document.getElementById(
    "repository-sort"
);

const resetButton = document.getElementById(
    "reset-filters"
);

// Populate language filter
function populateLanguageFilter() {
    const languages = getLanguages(allRepositories);

    languageFilter.replaceChildren(
        new Option("All languages", "all")
    );

    languages.forEach((language) => {
        const option = new Option(language, language);
        languageFilter.appendChild(option);
    });
}

// Apply search, filter and sorting
function updateProjects() {
    const filteredRepositories = filterRepositories(
        allRepositories,
        searchInput.value,
        languageFilter.value,
        sortSelect.value
    );

    renderProjects(filteredRepositories);

    const status = document.getElementById(
        "github-status"
    );

    if (filteredRepositories.length === 0) {
        status.textContent = "No matching repositories found.";
    } else {
        status.textContent =
            `Showing ${filteredRepositories.length} ` +
            `of ${allRepositories.length} repositories.`;
    }
}

// Filter event listeners
searchInput.addEventListener("input", updateProjects);

languageFilter.addEventListener("change", updateProjects);

sortSelect.addEventListener("change", updateProjects);

// Reset all filters
resetButton.addEventListener("click", () => {
    searchInput.value = "";
    languageFilter.value = "all";
    sortSelect.value = "name";

    updateProjects();
});

// Load and display GitHub repositories
async function loadRepositories() {
    const status = document.getElementById(
        "github-status"
    );

    const container = document.getElementById(
        "github-projects-grid"
    );

    const controls = document.getElementById(
        "repository-controls"
    );

    status.textContent = "Loading GitHub repositories...";
    status.classList.remove("error");

    container.setAttribute("aria-busy", "true");
    controls.hidden = true;

    try {
        allRepositories = await fetchRepositories();

        populateLanguageFilter();

        if (allRepositories.length === 0) {
            renderProjects([]);

            status.textContent =
                "No public repositories found.";
        } else {
            controls.hidden = false;

            updateProjects();
        }

    } catch (error) {
        renderProjects([]);

        status.textContent =
            "Unable to load GitHub repositories. Please try again later.";

        status.classList.add("error");

        console.error("Unable to load repositories:", error);

    } finally {
        container.setAttribute("aria-busy", "false");
    }
}

// Initialize GitHub data
loadRepositories();


