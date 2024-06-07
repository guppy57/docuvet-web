const countryList = require("country-list");

function getReorderedCountriesList() {
  const countries = countryList.getData();

  // Find the indices of the United States and Canada
  const usIndex = countries.findIndex(
    (country: any) => country.name === "United States of America"
  );
  const canadaIndex = countries.findIndex(
    (country: any) => country.name === "Canada"
  );

  // Create a new array with the United States and Canada at the top
  const reorderedCountries = [
    ...(usIndex !== -1 ? [countries[usIndex]] : []),
    ...(canadaIndex !== -1 ? [countries[canadaIndex]] : []),
    ...countries.filter(
      (_: any, index: number) => index !== usIndex && index !== canadaIndex
    ),
  ];

  return reorderedCountries;
}

export default getReorderedCountriesList;
