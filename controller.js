import { getSearchResultsWithDetails, getCompanyProfile, getStockHistory } from "./model.js";
import { getElements, renderSearchResults, showLoader, renderCompanyProfile, renderChart } from "./view.js";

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
  showLoader(true);
  try {
    const data = await getSearchResultsWithDetails(query);
    renderSearchResults(data);
  } catch (err) {
    console.error(err);
  } finally {
    showLoader(false);
  }
}

async function loadCompanyPage() {
  const params = new URLSearchParams(window.location.search);
  const symbol = params.get("symbol");
  if (!symbol) return;
  showLoader(true);
  try {
    const profile = await getCompanyProfile(symbol);
    renderCompanyProfile(profile);
    
    try {
      const history = await getStockHistory(symbol);
      if (history && history.historical && history.historical.length > 0) {
        renderChart(history);
      }
    } catch (chartError) {
      console.warn(chartError);
    }
  } catch (err) {
    console.error(err);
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
    if (e.key === "Enter") handleSearch(elements.searchInput.value);
  });

  let lastValue = "";
  const debouncedSearch = debounce((val) => {
    if (val.trim() === lastValue) return;
    lastValue = val.trim();
    if (!val.trim()) {
      if (elements.resultsList) elements.resultsList.innerHTML = "";
      elements.resultsContainer?.classList.add("hidden");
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
