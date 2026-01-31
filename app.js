// ---------- ELEMENTS (SAFE LOOKUP) ----------
const countriesDiv = document.getElementById("countries");
const favDiv = document.getElementById("favorites");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");
const searchBtn = document.getElementById("searchBtn");

// ---------- STATE ----------
let allCountries = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// ---------- API ----------
const API =
  "https://restcountries.com/v3.1/all?fields=name,capital,region,flags,cca2";

// ---------- ONLY RUN RESULTS PAGE LOGIC ----------
if (countriesDiv && favDiv && searchInput && filterSelect && searchBtn) {

  // FETCH DATA
  fetch(API)
    .then(res => {
      if (!res.ok) throw new Error("API failed");
      return res.json();
    })
    .then(data => {
      allCountries = Array.isArray(data) ? data : [];
      renderCountries(allCountries);
      renderFavorites();
    })
    .catch(() => {
      countriesDiv.innerHTML = "<h2>❌ Failed to load countries</h2>";
    });

  // ---------- RENDER FUNCTIONS ----------

  function renderCountries(list) {
    countriesDiv.innerHTML = "";

    if (!list || list.length === 0) {
      countriesDiv.innerHTML = "<h2>😢 No results found</h2>";
      return;
    }

    list.forEach(c => createCard(c, countriesDiv, true));
  }

  function renderFavorites() {
    favDiv.innerHTML = "";

    if (favorites.length === 0) {
      favDiv.innerHTML = "<p>No favorites yet</p>";
      return;
    }

    favorites.forEach(c => createCard(c, favDiv, false));
  }

  // ---------- CREATE CARD ----------

  function createCard(c, container, allowFav) {
    const card = document.createElement("div");
    card.className = "card";

    const capital = c.capital?.[0] || "N/A";

    card.innerHTML = `
      <img src="${c.flags.png}" alt="flag">
      <h3>${c.name.common}</h3>
      <p>🏛️ ${capital}</p>
      <p>🗺️ ${c.region}</p>
      <p>🏳️ ${c.cca2}</p>
      ${
        allowFav
          ? `<button class="fav-btn">❤️ Add</button>`
          : `<button class="fav-btn remove">❌ Remove</button>`
      }
    `;

    card.querySelector(".fav-btn").onclick = e => {
      e.stopPropagation();

      if (allowFav) {
        if (!favorites.some(f => f.cca2 === c.cca2)) {
          favorites.push(c);
          saveFavorites();
          renderFavorites();
        }
      } else {
        favorites = favorites.filter(f => f.cca2 !== c.cca2);
        saveFavorites();
        renderFavorites();
      }
    };

    container.appendChild(card);
  }

  // ---------- SEARCH LOGIC ----------

  function performSearch() {
    const text = searchInput.value.toLowerCase().trim();
    const type = filterSelect.value;

    if (!text) {
      renderCountries(allCountries);
      return;
    }

    const result = allCountries.filter(c => {
      const name = c.name.common.toLowerCase();
      const region = (c.region || "").toLowerCase();
      const code = (c.cca2 || "").toLowerCase();
      const capital = c.capital?.[0]?.toLowerCase() || "";

      if (type === "name") return name.includes(text);
      if (type === "region") return region.includes(text);
      if (type === "cca2") return code.includes(text);
      if (type === "capital") return capital.includes(text);

      return false;
    });

    renderCountries(result);
  }

  // ---------- EVENTS ----------
  searchBtn.onclick = performSearch;

  searchInput.addEventListener("keyup", e => {
    if (e.key === "Enter") performSearch();
  });

  // ---------- STORAGE ----------
  function saveFavorites() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }
}

// ---------- LANDING PAGE SAFE FUNCTIONS ----------
function toggleTheme() {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
}
