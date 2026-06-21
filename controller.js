import {
  getSearchResultsWithDetails,
  getCompanyProfile,
  getStockHistory,
} from "./model.js";
import {
  getElements,
  showLoader,
  showError,
  renderSearchResults,
  renderCompanyProfile,
  renderChart,
} from "./view.js";

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(null, args);
    }, delay);
  };
};

async function handleSearch(query) {
  const cleanQuery = query.trim();
  if (!cleanQuery) return;

  showLoader(true);
  showError("");

  try {
    const data = await getSearchResultsWithDetails(cleanQuery);
    renderSearchResults(data);
  } catch (error) {
    showError("Could not retrieve stocks. Check API limits or connection.");
    console.error(error);
  } finally {
    showLoader(false);
  }
}

async function loadCompanyPage() {
  const params = new URLSearchParams(window.location.search);
  const symbol = params.get("symbol");

  if (!symbol) {
    showError("No company symbol was provided in the query string.");
    showLoader(false);
    return;
  }

  showLoader(true);
  showError("");

  try {
    const profile = await getCompanyProfile(symbol);
    renderCompanyProfile(profile);

    try {
      const history = await getStockHistory(symbol);
      if (history && history.historical && history.historical.length > 0) {
        renderChart(history);
      }
    } catch (chartError) {
      console.warn("Failed to load historical data chart:", chartError);
      const chartContainer = document.querySelector(".chart-container");
      if (chartContainer) {
        chartContainer.innerHTML =
          "<p style='color: #991b1b; padding: 10px;'>Historical chart is not available for this symbol on your subscription tier.</p>";
      }
    }
  } catch (error) {
    showError("Failed to load details for this stock.");
    console.error(error);
  } finally {
    showLoader(false);
  }
}

const elements = getElements();
const isSearchPage = document.getElementById("search-page") !== null;
const isCompanyPage = document.getElementById("company-page") !== null;

if (isSearchPage) {
  elements.searchBtn?.addEventListener("click", () => {
    handleSearch(elements.searchInput.value);
  });

  elements.searchInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleSearch(elements.searchInput.value);
    }
  });

  let lastValue = "";
  const debouncedSearch = debounce((val) => {
    if (val.trim() === lastValue) return;
    lastValue = val.trim();

    if (!val.trim()) {
      if (elements.resultsList) elements.resultsList.innerHTML = "";
      elements.resultsContainer?.classList.add("hidden");
      elements.emptyState?.classList.remove("hidden");
      return;
    }
    handleSearch(val);
  }, 450);

  elements.searchInput?.addEventListener("input", (e) => {
    debouncedSearch(e.target.value);
  });
} else if (isCompanyPage) {
  loadCompanyPage();
}
