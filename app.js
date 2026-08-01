const API_NHTSA = "https://vpic.nhtsa.dot.gov/api/vehicles";
const makeSelect = document.getElementById("makeSelect");
const modelSelect = document.getElementById("modelSelect");
const carGrid = document.getElementById("carGrid");
const loadingIndicator = document.getElementById("loadingIndicator");

// 1. Listen for Brand Selection to fetch real Models
makeSelect.addEventListener("change", async (e) => {
  const make = e.target.value;
  if (!make) return;

  modelSelect.innerHTML = '<option value="">Loading models...</option>';
  modelSelect.disabled = true;
  
  try {
    // Fetch models for the selected make from NHTSA
    const res = await fetch(`${API_NHTSA}/getmodelsformake/${encodeURIComponent(make)}?format=json`);
    const data = await res.json();
    
    // Remove duplicates and sort alphabetically
    const uniqueModels = [...new Set(data.Results.map(item => item.Model_Name))].sort();
    
    modelSelect.innerHTML = '<option value="">-- Select a Model --</option>';
    uniqueModels.forEach(model => {
      modelSelect.innerHTML += `<option value="${model}">${model}</option>`;
    });
    
    modelSelect.disabled = false;
  } catch (err) {
    console.error("NHTSA API Error:", err);
    modelSelect.innerHTML = '<option value="">Error loading models</option>';
  }
});

// 2. Listen for Model Selection to build the Car Card
modelSelect.addEventListener("change", (e) => {
  const make = makeSelect.value;
  const model = e.target.value;
  
  if (make && model) {
    buildCarCard(make, model);
  }
});

// 3. Master function to fetch image and render the UI
async function buildCarCard(make, model) {
  // Clear grid and show loading state
  carGrid.innerHTML = "";
  loadingIndicator.classList.remove("hidden");
  
  try {
    const imageUrl = await fetchCarImage(make, model);
    
    // Build the HTML for the card
    const cardHTML = `
      <div class="car-card">
        <img src="${imageUrl}" alt="${make} ${model}" class="card-image" loading="lazy" />
        <div class="card-content">
          <span class="brand-tag">${make}</span>
          <h2>${model}</h2>
          <button class="btn-primary" onclick="alert('Full specs modal for ${make} ${model} coming soon!')">
            View Full Specs
          </button>
        </div>
      </div>
    `;
    
    // Hide loading and show the card
    loadingIndicator.classList.add("hidden");
    carGrid.innerHTML = cardHTML;
    
  } catch (err) {
    console.error("Master Fetch Error:", err);
    loadingIndicator.classList.add("hidden");
  }
}

// 4. Fetch dynamic images using Wikipedia's Open API (No API Key Required)
async function fetchCarImage(make, model) {
  // We add "car" to the search query to improve Wikipedia's accuracy
  const searchQuery = `${make} ${model} car`;
  
  // Wikipedia API Endpoint for querying page thumbnail images
  const wikiApiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchQuery)}&prop=pageimages&pithumbsize=600&format=json&origin=*`;
  
  try {
    const res = await fetch(wikiApiUrl);
    const data = await res.json();
    
    // Check if Wikipedia found pages with images
    if (data.query && data.query.pages) {
      // Get the first result's image
      const pages = Object.values(data.query.pages);
      const pageWithImage = pages.find(p => p.thumbnail && p.thumbnail.source);
      
      if (pageWithImage) {
        return pageWithImage.thumbnail.source;
      }
    }
    // Fallback image if Wikipedia doesn't have a good photo
    return "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80";
    
  } catch (err) {
    console.warn("Wikipedia Image API failed, using fallback.");
    return "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80";
  }
}