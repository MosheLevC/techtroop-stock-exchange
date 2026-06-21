import { searchStocks } from "./model.js";
import { getElements, renderSearchResults, showLoader } from "./view.js";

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

const elements = getElements();
elements.searchBtn?.addEventListener("click", () => {
  handleSearch(elements.searchInput.value);
});
