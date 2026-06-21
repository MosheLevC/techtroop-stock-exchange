import axios from "./node_modules/axios/dist/esm/axios.js";
import { FMP_API_KEY } from "./config.js";
const API_KEY = FMP_API_KEY;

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

export async function getBulkProfiles(symbolsArray) {
  if (symbolsArray.length === 0) return [];
  try {
    const response = await axios.get(`https://financialmodelingprep.com/stable/profile?symbol=${symbolsArray.join(",")}&apikey=${API_KEY}`);
    const raw = response.data || [];
    return raw.map(item => ({
      symbol: item.symbol || "",
      companyName: item.companyName || "",
      price: item.price || 0.0,
      changesPercentage: item.changePercentage || 0.0,
      image: item.image || ""
    }));
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getSearchResultsWithDetails(query) {
  const results = await searchStocks(query);
  if (results.length === 0) return [];
  const symbols = results.slice(0, 10).map(r => r.symbol);
  
  const chunks = [];
  const chunkSize = 3;
  for (let i = 0; i < symbols.length; i += chunkSize) {
    chunks.push(symbols.slice(i, i + chunkSize));
  }
  
  try {
    const chunkPromises = chunks.map(chunk => getBulkProfiles(chunk));
    const resultsArray = await Promise.all(chunkPromises);
    const profiles = resultsArray.flat();
    return results.map(item => {
      const prof = profiles.find(p => p.symbol.toUpperCase() === item.symbol.toUpperCase());
      return {
        symbol: item.symbol,
        name: item.name || (prof ? prof.companyName : ""),
        price: prof ? prof.price : 0.0,
        changesPercentage: prof ? prof.changesPercentage : 0.0,
        image: prof ? prof.image : ""
      };
    });
  } catch (err) {
    console.error(err);
    return results.map(r => ({ symbol: r.symbol, name: r.name, price: 0, changesPercentage: 0, image: "" }));
  }
}
