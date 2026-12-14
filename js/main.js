import { fetchRepositories } from "./github-api.js";
import { renderProjects } from "./projects.js";
import { getLanguages, filterRepositories } from "./filters.js";
import {
    renderStatistics,
    updateChartTheme
} from "./statistics.js";
import { fetchLanguages } from "./languages.js";
import { initializeTheme } from "./theme.js";

// Update chart when the theme changes
document.addEventListener("themechange", () => {
    updateChartTheme();
});

// Initialize theme switcher
initializeTheme();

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


// Repository state
let allRepositories = [];
let currentPage = 1;

const PAGE_SIZE = 4;

// Filter elements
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

// Refresh elements
const refreshButton = document.getElementById(
    "refresh-repositories"
);

const cacheStatus = document.getElementById(
    "cache-status"
);

// Pagination elements
const pagination = document.getElementById(
    "pagination"
);

const previousButton = document.getElementById(
    "previous-page"
);

const nextButton = document.getElementById(
    "next-page"
);

const pageInfo = document.getElementById(
    "page-info"
);

// Populate language filter
function populateLanguageFilter() {
    const selectedLanguage = languageFilter.value;
    const languages = getLanguages(allRepositories);

    languageFilter.replaceChildren(
        new Option("All languages", "all")
    );

    languages.forEach((language) => {
        languageFilter.appendChild(
            new Option(language, language)
        );
    });

    languageFilter.value =
        languages.includes(selectedLanguage)
            ? selectedLanguage
            : "all";
}

// Update pagination controls
function updatePagination(totalPages) {
    pagination.hidden = totalPages <= 1;

    pageInfo.textContent =
        `Page ${currentPage} of ${totalPages}`;

    previousButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;
}

// Filter and display repositories
function updateProjects() {
    const filteredRepositories = filterRepositories(
        allRepositories,
        searchInput.value,
        languageFilter.value,
        sortSelect.value
    );

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRepositories.length / PAGE_SIZE)
    );

    currentPage = Math.min(currentPage, totalPages);

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;

    const visibleRepositories =
        filteredRepositories.slice(startIndex, endIndex);

    renderProjects(visibleRepositories);

    updatePagination(totalPages);

    const status = document.getElementById(
        "github-status"
    );

    if (filteredRepositories.length === 0) {
        status.textContent =
            "No matching repositories found.";
    } else {
        status.textContent =
            `Showing ${startIndex + 1}–` +
            `${startIndex + visibleRepositories.length} ` +
            `of ${filteredRepositories.length} ` +
            `matching repositories ` +
            `(${allRepositories.length} total).`;
    }
}

// Reset page when filters change
function handleFilterChange() {
    currentPage = 1;
    updateProjects();
}

searchInput.addEventListener(
    "input",
    handleFilterChange
);

languageFilter.addEventListener(
    "change",
    handleFilterChange
);

sortSelect.addEventListener(
    "change",
    handleFilterChange
);

// Reset filters
resetButton.addEventListener("click", () => {
    searchInput.value = "";
    languageFilter.value = "all";
    sortSelect.value = "name";

    handleFilterChange();
});

// Previous page
previousButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        updateProjects();
    }
});

// Next page
nextButton.addEventListener("click", () => {
    if (!nextButton.disabled) {
        currentPage++;
        updateProjects();
    }
});

// Load GitHub repositories
async function loadRepositories(forceRefresh = false) {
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
    
    const statisticsStatus = document.getElementById(
        "statistics-status"
    );

    statisticsStatus.hidden = false;
    statisticsStatus.textContent = "Loading statistics...";

    cacheStatus.textContent = "";
    cacheStatus.classList.remove("warning");

    container.setAttribute("aria-busy", "true");

    refreshButton.disabled = true;
    refreshButton.textContent = "Loading...";

    controls.hidden = true;
    pagination.hidden = true;

    try {
        const result = await fetchRepositories(
            forceRefresh
        );

        allRepositories = result.repositories;
        currentPage = 1;

        populateLanguageFilter();
        
    try {
    const languages = await fetchLanguages(
        allRepositories,
        forceRefresh
    );

    renderStatistics(
        allRepositories,
        languages
    );

} catch (error) {
    console.warn(
        "Language statistics unavailable:",
        error
    );

    renderStatistics(allRepositories, {});

    document.getElementById(
        "language-summary"
    ).textContent =
        "Unable to load language distribution.";
}

        if (result.source === "cache") {
            cacheStatus.textContent =
                "Loaded from local cache.";

        } else if (result.source === "fallback") {
            cacheStatus.textContent =
                "GitHub unavailable. Showing cached data.";

            cacheStatus.classList.add("warning");

        } else {
            cacheStatus.textContent =
                "Loaded from GitHub API.";
        }

        if (allRepositories.length === 0) {
            renderProjects([]);
        
            renderStatistics([]);

            statisticsStatus.textContent =
                "Unable to load repository statistics.";

            status.textContent =
                "No public repositories found.";

        } else {
            controls.hidden = false;
            updateProjects();
        }

    } catch (error) {
        renderProjects([]);

        status.textContent =
            "Unable to load GitHub repositories. " +
            "Please try again later.";

        status.classList.add("error");

        console.error(
            "Unable to load repositories:",
            error
        );

    } finally {
        container.setAttribute("aria-busy", "false");

        refreshButton.disabled = false;
        refreshButton.textContent =
            "Refresh repositories";
    }
}

refreshButton.addEventListener("click", () => {
    loadRepositories(true);
});

if (document.readyState === "complete") {
    loadRepositories();
} else {
    window.addEventListener("load", () => {
        loadRepositories();
    }, { once: true });
}
