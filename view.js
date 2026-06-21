const elements = {
  loader: document.getElementById("loader"),
  errorMessage: document.getElementById("error-message"),

  searchInput: document.getElementById("search-input"),
  searchBtn: document.getElementById("search-btn"),
  resultsContainer: document.getElementById("results-container"),
  resultsList: document.getElementById("results-list"),
  emptyState: document.getElementById("empty-state"),

  companyDetails: document.getElementById("company-details"),
  logo: document.getElementById("company-logo"),
  name: document.getElementById("company-name"),
  symbol: document.getElementById("company-symbol"),
  price: document.getElementById("stock-price"),
  change: document.getElementById("price-change"),
  description: document.getElementById("company-desc"),
  website: document.getElementById("company-website"),
  chartCanvas: document.getElementById("stock-chart"),
};

let chartInstance = null;

export function getElements() {
  return elements;
}

export function showLoader(visible) {
  if (!elements.loader) return;
  if (visible) {
    elements.loader.classList.remove("hidden");
  } else {
    elements.loader.classList.add("hidden");
  }
}

export function showError(message) {
  if (!elements.errorMessage) return;
  if (message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.remove("hidden");
  } else {
    elements.errorMessage.classList.add("hidden");
  }
}

export function renderSearchResults(stocks) {
  if (!elements.resultsList) return;
  elements.resultsList.innerHTML = "";

  if (elements.emptyState) {
    elements.emptyState.classList.add("hidden");
  }

  if (stocks.length === 0) {
    elements.resultsContainer.classList.add("hidden");
    showError("No stock results found.");
    return;
  }

  elements.resultsContainer.classList.remove("hidden");

  stocks.forEach((stock) => {
    const li = document.createElement("li");
    li.className = "stock-item";

    const isUp = stock.changesPercentage >= 0;
    const changeClass = isUp ? "up" : "down";
    const changeSign = isUp ? "+" : "";

    li.innerHTML = `
      <a href="company.html?symbol=${stock.symbol}">
        <img class="logo-img" src="${stock.image}" alt="" onerror="this.style.display='none'">
        <div class="info">
          <strong>${stock.symbol}</strong> - ${stock.name}
        </div>
        <div class="metrics">
          <span>$${stock.price.toFixed(2)}</span>
          <span class="${changeClass}">${changeSign}${stock.changesPercentage.toFixed(2)}%</span>
        </div>
      </a>
    `;
    elements.resultsList.appendChild(li);
  });
}

export function renderCompanyProfile(profile) {
  if (!elements.companyDetails) return;
  elements.companyDetails.classList.remove("hidden");

  if (elements.logo) {
    elements.logo.src = profile.image;
    elements.logo.onerror = () => {
      elements.logo.style.display = "none";
    };
  }

  if (elements.name) elements.name.textContent = profile.companyName;
  if (elements.symbol) elements.symbol.textContent = profile.symbol;
  if (elements.description)
    elements.description.textContent = profile.description;

  if (elements.price) {
    elements.price.textContent = `$${profile.price.toFixed(2)}`;
  }

  if (elements.change) {
    const isUp = profile.changesPercentage >= 0;
    const sign = isUp ? "+" : "";
    elements.change.textContent = `${sign}${profile.changesPercentage.toFixed(2)}%`;
    elements.change.className = isUp ? "up" : "down";
  }

  if (elements.website) {
    if (profile.website) {
      elements.website.href = profile.website;
      elements.website.style.display = "inline-block";
    } else {
      elements.website.style.display = "none";
    }
  }
}

export function renderChart(historyData) {
  if (!elements.chartCanvas) return;

  const context = elements.chartCanvas.getContext("2d");
  if (chartInstance) {
    chartInstance.destroy();
  }

  const data = [...historyData.historical].reverse();
  const labels = data.map((item) => item.date);
  const prices = data.map((item) => item.close);

  chartInstance = new Chart(context, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Closing Price",
          data: prices,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          fill: true,
          tension: 0.1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
    },
  });
}
