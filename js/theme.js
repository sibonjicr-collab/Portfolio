
const THEME_KEY = "portfolio-theme";

const systemTheme = window.matchMedia(
    "(prefers-color-scheme: dark)"
);

// Read saved theme
function getSavedTheme() {
    try {
        const theme = localStorage.getItem(THEME_KEY);

        if (theme === "dark" || theme === "light") {
            return theme;
        }

        return null;

    } catch (error) {
        console.warn("Unable to read saved theme:", error);
        return null;
    }
}

// Save theme preference
function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);

    } catch (error) {
        console.warn("Unable to save theme:", error);
    }
}

// Detect operating system preference
function getSystemTheme() {
    return systemTheme.matches ? "dark" : "light";
}

// Update theme button
function updateThemeButton(theme) {
    const button = document.getElementById(
        "theme-toggle"
    );

    const icon = document.getElementById(
        "theme-icon"
    );

    const label = document.getElementById(
        "theme-label"
    );

    const isDark = theme === "dark";

    icon.textContent = isDark ? "☀" : "☾";

    label.textContent = isDark
        ? "Light Mode"
        : "Dark Mode";

    button.setAttribute(
        "aria-label",
        isDark
            ? "Switch to light mode"
            : "Switch to dark mode"
    );
}

// Apply selected theme
function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    updateThemeButton(theme);

    document.dispatchEvent(
        new CustomEvent("themechange", {
            detail: { theme }
        })
    );
}

// Initialize theme switcher
export function initializeTheme() {
    const button = document.getElementById(
        "theme-toggle"
    );

    let selectedTheme = getSavedTheme();

    const initialTheme =
        selectedTheme || getSystemTheme();

    applyTheme(initialTheme);

    button.hidden = false;

    // Handle manual theme changes
    button.addEventListener("click", () => {
        const currentTheme =
            document.documentElement.dataset.theme;

        const newTheme = currentTheme === "dark"
            ? "light"
            : "dark";

        selectedTheme = newTheme;

        saveTheme(newTheme);
        applyTheme(newTheme);
    });

    // Follow system preference if no manual choice exists
    systemTheme.addEventListener("change", () => {
        if (!selectedTheme) {
            applyTheme(getSystemTheme());
        }
    });
}
