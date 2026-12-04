import { fetchRepositories } from "./github-api.js";
import { renderProjects } from "./projects.js";
import { fetchRepositories } from "./github-api.js";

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

// Load and display GitHub repositories
async function loadRepositories() {
    const status = document.getElementById("github-status");

    const container = document.getElementById(
        "github-projects-grid"
    );

    status.textContent = "Loading GitHub repositories...";
    status.classList.remove("error");

    container.setAttribute("aria-busy", "true");

    try {
        const repositories = await fetchRepositories();

        renderProjects(repositories);

        if (repositories.length === 0) {
            status.textContent = "No public repositories found.";
        } else {
            status.textContent =
                `${repositories.length} public ${
                    repositories.length === 1
                        ? "repository"
                        : "repositories"
                } loaded.`;
        }

    } catch (error) {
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

