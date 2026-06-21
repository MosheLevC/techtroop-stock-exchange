import { searchStocks } from "./model.js";
import { getElements, renderSearchResults } from "./view.js";

async function handleSearch(query) {
  const data = await searchStocks(query);
  renderSearchResults(data);
}

const elements = getElements();
elements.searchBtn?.addEventListener("click", () => {
  handleSearch(elements.searchInput.value);
});
