const generateUrlParams = (payload) => {
  const params = new URLSearchParams();

  for (const key in payload) {
    const value = payload[key];
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  }

  return params.toString();
};

module.exports = { generateUrlParams };
