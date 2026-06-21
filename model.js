import axios from "./node_modules/axios/dist/esm/axios.js";
import { FMP_API_KEY } from "./config.js";

const API_KEY = FMP_API_KEY;

export async function searchStocks(query) {
  const cleanQuery = query.trim().toUpperCase();
  if (!cleanQuery) return [];

  try {
    const response = await axios.get(
      `https://financialmodelingprep.com/stable/search-symbol?query=${encodeURIComponent(query)}&limit=10&apikey=${API_KEY}`,
    );
    const results = response.data || [];
    return results
      .filter((item) => item.exchange === "NASDAQ")
      .map((item) => ({
        symbol: item.symbol,
        name: item.name,
      }));
  } catch (error) {
    console.error("Error searching stocks:", error.message);
    return [];
  }
}

export async function getCompanyProfile(symbol) {
  const cleanSymbol = symbol.trim().toUpperCase();
  try {
    const response = await axios.get(
      `https://financialmodelingprep.com/stable/profile?symbol=${cleanSymbol}&apikey=${API_KEY}`,
    );
    const profileData = response.data?.[0];
    if (!profileData) throw new Error("No profile data found");

    return {
      symbol: profileData.symbol || cleanSymbol,
      companyName: profileData.companyName || "",
      price: profileData.price || 0.0,
      changesPercentage:
        profileData.changePercentage !== undefined
          ? profileData.changePercentage
          : profileData.change || 0.0,
      image:
        profileData.image ||
        `https://financialmodelingprep.com/image-stock/${cleanSymbol}.png`,
      description: profileData.description || "",
      website: profileData.website || "",
    };
  } catch (error) {
    console.error("Error fetching company profile:", error.message);
    throw error;
  }
}

export async function getBulkProfiles(symbolsArray) {
  if (symbolsArray.length === 0) return [];

  try {
    const response = await axios.get(
      `https://financialmodelingprep.com/stable/profile?symbol=${symbolsArray.join(",")}&apikey=${API_KEY}`,
    );
    const profileList = response.data || [];
    return profileList.map((item) => ({
      symbol: item.symbol || "",
      companyName: item.companyName || "",
      price: item.price || 0.0,
      changesPercentage:
        item.changePercentage !== undefined
          ? item.changePercentage
          : item.change || 0.0,
      image:
        item.image ||
        `https://financialmodelingprep.com/image-stock/${item.symbol}.png`,
    }));
  } catch (error) {
    console.error("Error fetching bulk profiles:", error.message);
    return [];
  }
}

export async function getStockHistory(symbol) {
  const cleanSymbol = symbol.trim().toUpperCase();
  try {
    const response = await axios.get(
      `https://financialmodelingprep.com/stable/historical-price-eod/light?symbol=${cleanSymbol}&apikey=${API_KEY}`,
    );
    const historyList = response.data || [];
    const historicalPoints = historyList.slice(0, 30).map((item) => ({
      date: item.date,
      close: item.price || item.close || 0.0,
    }));
    return { symbol: cleanSymbol, historical: historicalPoints };
  } catch (error) {
    console.error("Error fetching stock history:", error.message);
    throw error;
  }
}

export async function getSearchResultsWithDetails(query) {
  try {
    const results = await searchStocks(query);
    if (results.length === 0) return [];

    const symbols = results.slice(0, 10).map((r) => r.symbol);
    const chunks = [];
    const chunkSize = 3;
    for (let i = 0; i < symbols.length; i += chunkSize) {
      chunks.push(symbols.slice(i, i + chunkSize));
    }

    const chunkPromises = chunks.map((chunk) => getBulkProfiles(chunk));
    const resultsArray = await Promise.all(chunkPromises);
    const profiles = resultsArray.flat();

    return results.map((item) => {
      const profile = profiles.find(
        (p) => p.symbol.toUpperCase() === item.symbol.toUpperCase(),
      );
      return {
        symbol: item.symbol,
        name: item.name || (profile ? profile.companyName : ""),
        price: profile ? profile.price : 0.0,
        changesPercentage: profile ? profile.changesPercentage : 0.0,
        image: profile
          ? profile.image
          : `https://financialmodelingprep.com/image-stock/${item.symbol}.png`,
      };
    });
  } catch (error) {
    console.error("Error in search details mapping:", error.message);
    return [];
  }
}
