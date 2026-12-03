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


// Load GitHub repositories
async function loadRepositories() {
    try {
        const repositories = await fetchRepositories();

        console.log("GitHub repositories:", repositories);

        console.table(
            repositories.map((repository) => ({
                Name: repository.name,
                Language: repository.language || "Unknown",
                Stars: repository.stargazers_count,
                Forks: repository.forks_count
            }))
        );

    } catch (error) {
        console.error("Unable to load repositories:", error);
    }
}

// Initialize GitHub data
loadRepositories();
