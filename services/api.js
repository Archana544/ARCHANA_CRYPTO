export const fetchCryptoList = async () => {
  const response = await fetch('https://api.coinlore.net/api/tickers/?start=0&limit=50');
  return response.json();
};

export const fetchCryptoDetails = async (id) => {
  const response = await fetch(`https://api.coinlore.net/api/ticker/?id=${id}`);
  return response.json();
};