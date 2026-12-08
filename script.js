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


const AI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const GEMINI_API_KEY = "AQ.Ab8RN6LKh60PHr5G1H7A5Z98KqoqzD-FI2TSyZRW3Q6JY0RsCw"; // Leave empty if calling via your own backend/proxy; avoid committing secret keys to public repos

const aiForm = document.getElementById("aiForm");
const aiInput = document.getElementById("aiInput");
const aiStatus = document.getElementById("aiStatus");
const aiAnswer = document.getElementById("aiAnswer");

aiForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = aiInput.value.trim();
  if (!question) return;

  if (!GEMINI_API_KEY) {
    aiStatus.textContent = "";
    aiAnswer.textContent = "Add a Gemini API key or connect a backend proxy endpoint to enable live AI replies.";
    return;
  }

  aiStatus.textContent = "Thinking...";
  aiAnswer.textContent = "";

  try {
    
    const res = await fetch(AI_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: "You are a helpful Q&A assistant on Sandesh's personal cinema and art site. Give clear, concise answers." }]
          },
          contents: [{ parts: [{ text: question }] }]
        })
      });
          
    if (!res.ok) throw new Error("AI request failed");
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No answer returned.";

    aiStatus.textContent = "";
    aiAnswer.textContent = reply;
  } catch (err) {
    aiStatus.textContent = "";
    aiAnswer.textContent = "Could not reach the AI service.";
  }
});
