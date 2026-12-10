
const articles = [
    {
        category: "Shipping",
        title: "Global Maritime Trade: Understanding the Changing Shipping Landscape",
        description: "Explore the trends, challenges and developments shaping international maritime transportation.",
        date: "Demo Article"
    },
    {
        category: "Aviation",
        title: "Air Cargo: The Growing Importance of Global Air Freight",
        description: "Discover how air cargo connects international markets and supports modern supply chains.",
        date: "Demo Article"
    },
    {
        category: "Road",
        title: "Road Freight: The Backbone of Regional Transportation",
        description: "An introduction to the role of road transportation in global logistics networks.",
        date: "Demo Article"
    },
    {
        category: "Rail",
        title: "Rail Logistics: Connecting Markets Across Continents",
        description: "Learn about the opportunities and challenges of modern railway freight.",
        date: "Demo Article"
    },
    {
        category: "Supply Chain",
        title: "Supply Chain Management in a Connected World",
        description: "Understand the importance of visibility, planning and coordination in supply chains.",
        date: "Demo Article"
    },
    {
        category: "Shipping",
        title: "Container Shipping: How Global Trade Moves",
        description: "Explore the role of container transportation in international commerce.",
        date: "Demo Article"
    }
];

const newsContainer = document.getElementById("newsContainer");
const searchInput = document.getElementById("searchInput");
const categoryButtons = document.querySelectorAll(".category-btn");
const noResults = document.getElementById("noResults");

let selectedCategory = "All";

function displayNews() {
    const searchTerm = searchInput.value.toLowerCase();

    const filteredArticles = articles.filter(article => {
        const matchesCategory =
            selectedCategory === "All" ||
            article.category === selectedCategory;

        const matchesSearch =
            article.title.toLowerCase().includes(searchTerm) ||
            article.description.toLowerCase().includes(searchTerm) ||
            article.category.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    newsContainer.innerHTML = "";

    filteredArticles.forEach(article => {
        const card = document.createElement("article");
        card.className = "news-card";

        const category = document.createElement("span");
        category.className = "news-category";
        category.textContent = article.category;

        const title = document.createElement("h3");
        title.textContent = article.title;

        const description = document.createElement("p");
        description.textContent = article.description;

        const date = document.createElement("div");
        date.className = "news-date";
        date.textContent = article.date;

        card.append(category, title, description, date);
        newsContainer.appendChild(card);
    });

    noResults.hidden = filteredArticles.length > 0;
}

categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        categoryButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        displayNews();
    });
});

searchInput.addEventListener("input", displayNews);

displayNews();

console.log("World Logistics Monitor is running!");
