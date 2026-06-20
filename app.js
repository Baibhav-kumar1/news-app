// State
let articles = [];
let currentCategory = 'general';
let searchQuery = '';

// DOM Elements
const newsGrid = document.getElementById('news-grid');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

const loadingState = document.getElementById('loading-state');
const emptyState = document.getElementById('empty-state');
const errorState = document.getElementById('error-state');
const retryBtn = document.getElementById('retry-btn');
const errorMessage = document.getElementById('error-message');

// Fetch News Data from newsdata.io
async function fetchNews(category = 'general', query = '') {
  showState('loading');
  newsGrid.innerHTML = '';
  
  try {
    let url = `https://newsdata.io/api/1/latest?apikey=pub_570e4149bdc34773a910fa48b59b607b&country=in&language=en`;
    if (category !== 'general') url += `&category=${category}`;
    if (query) url += `&q=${encodeURIComponent(query)}`;
    
    const response = await fetch(url);
    
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    
    if (data.status === 'success') {
      articles = data.results.map(a => ({
        title: a.title,
        description: a.description,
        urlToImage: a.image_url,
        url: a.link,
        publishedAt: a.pubDate,
        source: { name: a.source_name },
        author: a.creator?.[0] || null,
      }));
      renderNews();
    } else {
      throw new Error(data.message || 'Failed to fetch');
    }
  } catch (error) {
    console.error('Fetch error:', error);
    errorMessage.textContent = 'Unable to load news feed at this time.';
    showState('error');
  }
}

// Render Articles
function renderNews() {
  if (articles.length === 0) {
    showState('empty');
    return;
  }

  showState('success');
  newsGrid.innerHTML = '';

  articles.forEach(article => {
    // skip articles without titles or images for a cleaner UI
    if (!article.title || !article.urlToImage) return;

    const date = new Date(article.publishedAt).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    const card = document.createElement('article');
    card.className = 'news-card';
    card.innerHTML = `
      <img src="${article.urlToImage}" alt="News Image" class="news-img" loading="lazy" onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">
      <div class="news-content">
        <div class="news-source">
          <span>${article.source.name}</span>
          <span class="news-date">${date}</span>
        </div>
        <h3 class="news-title">${article.title}</h3>
        <p class="news-desc">${article.description || ''}</p>
        <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="news-link">Read Full Article →</a>
      </div>
    `;
    newsGrid.appendChild(card);
  });
  
  if(newsGrid.innerHTML === '') {
     showState('empty');
  }
}

// State Management
function showState(state) {
  loadingState.style.display = 'none';
  emptyState.style.display = 'none';
  errorState.style.display = 'none';
  newsGrid.style.display = 'none';

  switch (state) {
    case 'loading': loadingState.style.display = 'block'; break;
    case 'empty': emptyState.style.display = 'block'; break;
    case 'error': errorState.style.display = 'block'; break;
    case 'success': newsGrid.style.display = 'grid'; break;
  }
}

// Event Listeners
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    currentCategory = btn.dataset.category;
    searchInput.value = '';
    searchQuery = '';
    fetchNews(currentCategory);
  });
});

function performSearch() {
  const query = searchInput.value.trim();
  searchQuery = query;
  fetchNews(currentCategory, query);
}

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') performSearch();
});

searchBtn.addEventListener('click', performSearch);

retryBtn.addEventListener('click', () => {
  fetchNews(currentCategory, searchQuery);
});

// Init
fetchNews(currentCategory);