const API_KEY = "409c0db80cd014c2c09d0f676b691b54";
const IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER = "https://via.placeholder.com/200x300?text=No+Image";

const LETTERBOXD_RATINGS = {};

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const statusEL = document.getElementById("status");
const resultEL = document.getElementById("result");

form.addEventListener("submit", async (e) => {
  e.preventEffect?.();
  e.preventDefault();
  const query = input.value.trim();
  if (!query) return;

  statusEL.textContent = "Searching...";
  resultEL.innerHTML = "";

  try {
    const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);

    if (!res.ok) {
      throw new Error(`TMDB returned HTTP ${res.status}`);
    }

    const data = await res.json();

    if (!data.results || data.results.length === 0) {
      statusEL.textContent = "No Movie Found";
      return;
    }

    const movie = data.results[0];
    const year = movie.release_date ? movie.release_date.split("-")[0] : "Unknown";
    const poster = movie.poster_path ? IMG_POSTER + movie.poster_path : PLACEHOLDER;

    const lbRating = LETTERBOXD_RATINGS[movie.title];
    const ratingText = lbRating
      ? `Letterboxd: ★ ${lbRating} (TMDB: ${movie.vote_average.toFixed(1)}/10)`
      : `TMDB Rating: ★ ${movie.vote_average.toFixed(1)}/10 · Letterboxd: Not added`;

    statusEL.textContent = "";
    resultEL.innerHTML = `
      <div class="movie-header">
        <img src="${poster}" alt="${movie.title}">
        <div class="movie-info">
          <h2>${movie.title} (${year})</h2>
          <p>${ratingText}</p>
          <p>${movie.overview}</p>
        </div>
      </div>
    `;
  } catch (err) {
    console.error("Movie search failed:", err);
    statusEL.textContent = err.message || "Something went wrong";
  }
});
