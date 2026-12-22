const regionNames = new Intl.DisplayNames(
    ["en"], {type: "region", fallback: "none"});

// Countries the external API covers with a whole section, not a place tag.
const SECTIONS = {
  AU: "australia-news",
  GB: "uk-news",
  US: "us-news",
};

// Place tag id prefixes per country. All other countries are under "world/".
const TAG_PREFIXES = {
  AU: ["australia-news/"],
  CX: ["australia-news/"],
  FK: ["uk/"],
  GB: ["uk/", "uk-news/"],
  GG: ["uk-news/"],
  IM: ["uk/"],
  JE: ["uk/"],
  KY: ["us-news/"],
  NF: ["australia-news/"],
  PR: ["us-news/"],
  US: ["us-news/"],
};

// Where the external API's tag title differs from the Intl region name.
const NAMES = {
  CD: "Democratic Republic of the Congo",
  CG: "Congo-Brazzaville",
  GM: "The Gambia",
  HK: "Hong Kong",
  KN: "St Kitts and Nevis",
  LC: "St Lucia",
  MM: "Myanmar",
  MO: "Macau",
  PS: "Palestine",
  SH: "St Helena",
  TR: "Turkey",
  VA: "Vatican",
  VC: "St Vincent and the Grenadines",
};

// Returns null if the code is not a known ISO 3166-1 alpha-2 country code.
const getCountry = (value) => {
  if (typeof value !== "string" || !/^[a-z]{2}$/i.test(value)) {
    return null;
  }
  // "UK" is not the ISO code, but a common mistake for it.
  const code = value.toUpperCase().replace("UK", "GB");
  const name = NAMES[code] || regionNames.of(code);
  if (!name) {
    return null;
  }
  return {
    name: name,
    section: SECTIONS[code],
    tagPrefixes: TAG_PREFIXES[code] || ["world/"],
  };
};

exports.getCountry = getCountry;
