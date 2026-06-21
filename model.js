import axios from "./node_modules/axios/dist/esm/axios.js";
const API_KEY = "vcgDFNf4QFRHvXBpcN50gEx3K3jTphyc";

export async function searchStocks(query) {
  const q = query.trim().toUpperCase();
  if (!q) return [];
  try {
    const response = await axios.get(`https://financialmodelingprep.com/stable/search-symbol?query=${encodeURIComponent(query)}&limit=10&apikey=${API_KEY}`);
    const raw = response.data || [];
    return raw.filter(item => item.exchange === "NASDAQ").map(item => ({ symbol: item.symbol, name: item.name }));
  } catch (error) {
    console.error(error);
    return [];
  }
}
