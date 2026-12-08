const API_KEY = "409c0db80cd014c2c09d0f676b691b54"
const IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const IMG_PROFILE = "https://image.tmdb.org/t/p/w185";
const PLACEHOLDER = "https://via.placeholder.com/200x300?text=No+Image";

const LETTERBOXD_RATINGS = {
  // "Movie Title": "4.3 / 5"
};

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const statusEL = document.getElementById("status");
const resultEL = document.getElementById("result");

function renderPeople(title, people) {
  if (!people.length) return `<h3>${title}</h3><p>Not listed</p>`;
  const cards = people.map(p => `
    <div class="person-card">
      <img src="${p.profile_path ? IMG_PROFILE + p.profile_path : PLACEHOLDER}" alt="${p.name}">
      <p>${p.name}</p>
    </div>
  `).join("");
  return `<h3>${title}</h3><div class="people-grid">${cards}</div>`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (!query) return;

  statusEL.textContent = "Searching...";
  resultEL.innerHTML = "";

  try {
    const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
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

    const creditsRes = await fetch(`https://api.themoviedb.org/3/movie/${movie.id}/credits?api_key=${API_KEY}`);
    const credits = await creditsRes.json();

    const directors = credits.crew.filter(p => p.job === "Director");
    const musicDirectors = credits.crew.filter(
      p => p.job === "Original Music Composer" || p.job === "Music"
    );
    const mainLeads = credits.cast.slice(0, 4);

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
      ${renderPeople("Director", directors)}
      ${renderPeople("Music Director", musicDirectors)}
      ${renderPeople("Main Leads", mainLeads)}
    `;
  } catch (err) {
    statusEL.textContent = "Something went wrong";
  }
});