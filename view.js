const elements = {
  loader: document.getElementById("loader"),
  searchInput: document.getElementById("search-input"),
  searchBtn: document.getElementById("search-btn"),
  resultsContainer: document.getElementById("results-container"),
  resultsList: document.getElementById("results-list"),
  emptyState: document.getElementById("empty-state")
};

export function getElements() { return elements; }

export function showLoader(visible) {
  if (!elements.loader) return;
  if (visible) elements.loader.classList.remove("hidden");
  else elements.loader.classList.add("hidden");
}

export function renderSearchResults(stocks) {
  if (!elements.resultsList) return;
  elements.resultsList.innerHTML = "";
  if (elements.emptyState) elements.emptyState.classList.add("hidden");
  if (stocks.length === 0) {
    elements.resultsContainer.classList.add("hidden");
    return;
  }
  elements.resultsContainer.classList.remove("hidden");
  stocks.forEach(stock => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="company.html?symbol=${stock.symbol}"><strong>${stock.symbol}</strong> - ${stock.name}</a>`;
    elements.resultsList.appendChild(li);
  });
}
