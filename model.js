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

export async function getCompanyProfile(symbol) {
  const sym = symbol.trim().toUpperCase();
  try {
    const response = await axios.get(`https://financialmodelingprep.com/stable/profile?symbol=${sym}&apikey=${API_KEY}`);
    const data = response.data?.[0];
    if (!data) throw new Error("No profile data");
    return {
      symbol: data.symbol || sym,
      companyName: data.companyName || "",
      price: data.price || 0.0,
      changesPercentage: data.changePercentage || 0.0,
      image: data.image || "",
      description: data.description || "",
      website: data.website || ""
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export async function getStockHistory(symbol) {
  const sym = symbol.trim().toUpperCase();
  try {
    const response = await axios.get(`https://financialmodelingprep.com/stable/historical-price-eod/light?symbol=${sym}&apikey=${API_KEY}`);
    const raw = response.data || [];
    const points = raw.slice(0, 30).map(item => ({ date: item.date, close: item.price || 0.0 }));
    return { symbol: sym, historical: points };
  } catch (error) {
    console.error(error);
    throw error;
  }
}
