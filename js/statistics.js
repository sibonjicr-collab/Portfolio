
// Store the current chart instance
let languageChart = null;

// Chart colors
const CHART_COLORS = [
    "#2dd4bf",
    "#60a5fa",
    "#a78bfa",
    "#fbbf24",
    "#f87171",
    "#34d399",
    "#fb923c",
    "#94a3b8"
];

// Calculate repository statistics
export function calculateStatistics(repositories) {
    const totalRepositories = repositories.length;

    const totalStars = repositories.reduce(
        (sum, repository) =>
            sum + repository.stargazers_count,
        0
    );

    const totalForks = repositories.reduce(
        (sum, repository) =>
            sum + repository.forks_count,
        0
    );

    const languages = new Map();

    repositories.forEach((repository) => {
        const language = repository.language || "Unknown";

        languages.set(
            language,
            (languages.get(language) || 0) + 1
        );
    });

    return {
        totalRepositories,
        totalStars,
        totalForks,
        languages
    };
}

// Render language chart
function renderLanguageChart(languages) {
    const canvas = document.getElementById(
        "language-chart"
    );

    const summary = document.getElementById(
        "language-summary"
    );

    const labels = [...languages.keys()];
    const values = [...languages.values()];

    summary.textContent = labels.map(
        (language, index) =>
            `${language}: ${values[index]}`
    ).join(" | ");

    // Remove previous chart before creating a new one
    if (languageChart) {
        languageChart.destroy();
        languageChart = null;
    }

    if (typeof window.Chart !== "function") {
        canvas.hidden = true;

        summary.textContent +=
            " — Chart visualization unavailable.";

        return;
    }

    canvas.hidden = false;

    const styles = getComputedStyle(
        document.documentElement
    );

    const textColor = styles
        .getPropertyValue("--text")
        .trim();

    const surfaceColor = styles
        .getPropertyValue("--surface")
        .trim();

    languageChart = new window.Chart(canvas, {
        type: "doughnut",

        data: {
            labels: labels,

            datasets: [{
                data: values,

                backgroundColor: labels.map(
                    (_, index) =>
                        CHART_COLORS[
                            index % CHART_COLORS.length
                        ]
                ),

                borderColor: surfaceColor,
                borderWidth: 3,
                hoverOffset: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",

            animation: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? false : {
                duration: 800
            },

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: textColor,
                        padding: 20
                    }
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;

                            const total = values.reduce(
                                (sum, number) => sum + number,
                                0
                            );

                            const percentage =
                                (value / total * 100)
                                    .toFixed(1);

                            return `${context.label}: ` +
                                `${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Render all statistics
export function renderStatistics(repositories) {
    const content = document.getElementById(
        "statistics-content"
    );

    const status = document.getElementById(
        "statistics-status"
    );

    if (repositories.length === 0) {
        content.hidden = true;
        status.hidden = false;

        status.textContent =
            "No repository statistics available.";

        if (languageChart) {
            languageChart.destroy();
            languageChart = null;
        }

        return;
    }

    const statistics = calculateStatistics(repositories);

    document.getElementById(
        "total-repositories"
    ).textContent = statistics.totalRepositories;

    document.getElementById(
        "total-stars"
    ).textContent = statistics.totalStars;

    document.getElementById(
        "total-forks"
    ).textContent = statistics.totalForks;

    content.hidden = false;
    status.hidden = true;

    renderLanguageChart(statistics.languages);
}
