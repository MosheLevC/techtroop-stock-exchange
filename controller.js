import { searchStocks, getCompanyProfile, getStockHistory } from "./model.js";
import { getElements, renderSearchResults, showLoader, renderCompanyProfile, renderChart } from "./view.js";

async function handleSearch(query) {
  showLoader(true);
  try {
    const data = await searchStocks(query);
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
} else if (isCompanyPage) {
  loadCompanyPage();
}
