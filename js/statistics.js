
let languageChart = null;

const CHART_COLORS = [
    "#2dd4bf",
    "#60a5fa",
    "#fbbf24",
    "#a78bfa",
    "#f87171",
    "#34d399",
    "#fb923c",
    "#94a3b8"
];

// Calculate repository statistics
export function calculateStatistics(repositories) {
    return {
        totalRepositories: repositories.length,

        totalStars: repositories.reduce(
            (sum, repository) =>
                sum + repository.stargazers_count,
            0
        ),

        totalForks: repositories.reduce(
            (sum, repository) =>
                sum + repository.forks_count,
            0
        )
    };
}

// Render language distribution
function renderLanguageChart(languages) {
    const canvas = document.getElementById(
        "language-chart"
    );

    const summary = document.getElementById(
        "language-summary"
    );

    const container = canvas.parentElement;

    if (languageChart) {
        languageChart.destroy();
        languageChart = null;
    }

    const sortedLanguages = Object.entries(
        languages
    ).filter(
        ([language, bytes]) => bytes > 0
    ).sort(
        (a, b) => b[1] - a[1]
    );

    const labels = sortedLanguages.map(
        ([language]) => language
    );

    const values = sortedLanguages.map(
        ([language, bytes]) => bytes
    );

    const total = values.reduce(
        (sum, bytes) => sum + bytes,
        0
    );

    if (total === 0) {
        container.hidden = true;
        summary.textContent =
            "No language data available.";
        return;
    }

    summary.textContent = sortedLanguages.map(
        ([language, bytes]) => {
            const percentage =
                (bytes / total * 100).toFixed(1);

            return `${language}: ${percentage}%`;
        }
    ).join(" | ");

    if (typeof window.Chart !== "function") {
        container.hidden = true;

        summary.textContent +=
            " — Chart visualization unavailable.";

        return;
    }

    container.hidden = false;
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
            labels,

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
                            const bytes = context.raw;

                            const percentage =
                                (bytes / total * 100)
                                    .toFixed(1);

                            return `${context.label}: ` +
                                `${percentage}% ` +
                                `(${bytes.toLocaleString()} bytes)`;
                        }
                    }
                }
            }
        }
    });
}

// Render repository statistics
export function renderStatistics(
    repositories,
    languages = {}
) {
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

    const statistics = calculateStatistics(
        repositories
    );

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

    renderLanguageChart(languages);
}

// Update chart colors after a theme change
export function updateChartTheme() {
    if (!languageChart) {
        return;
    }

    const styles = getComputedStyle(
        document.documentElement
    );

    const textColor = styles
        .getPropertyValue("--text")
        .trim();

    const surfaceColor = styles
        .getPropertyValue("--surface")
        .trim();

    languageChart.options.plugins.legend.labels.color =
        textColor;

    languageChart.data.datasets.forEach((dataset) => {
        dataset.borderColor = surfaceColor;
    });

    languageChart.update("none");
}