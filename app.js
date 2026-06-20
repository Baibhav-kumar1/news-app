// State
let articles = [];
let currentCategory = 'general';
let searchQuery = '';

// DOM Elements
const newsGrid = document.getElementById('news-grid');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');

const loadingState = document.getElementById('loading-state');
const emptyState = document.getElementById('empty-state');
const errorState = document.getElementById('error-state');
const retryBtn = document.getElementById('retry-btn');
const errorMessage = document.getElementById('error-message');

// Fetch News Data using the open saurav.tech proxy
async function fetchNews(category = 'general') {
  showState('loading');
  newsGrid.innerHTML = '';
  
  try {
    // using open news proxy to avoid API key requirements for demo
    const url = `https://saurav.tech/NewsAPI/top-headlines/category/${category}/in.json`;
    const response = await fetch(url);
    
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    
    if (data.status === 'ok') {
      articles = data.articles;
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
  const filtered = articles.filter(article => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = article.title?.toLowerCase().includes(q);
    const descMatch = article.description?.toLowerCase().includes(q);
    return titleMatch || descMatch;
  });

  if (filtered.length === 0) {
    showState('empty');
    return;
  }

  showState('success');
  newsGrid.innerHTML = '';

  filtered.forEach(article => {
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

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim();
  renderNews();
});

retryBtn.addEventListener('click', () => {
  fetchNews(currentCategory);
});

// Init
fetchNews(currentCategory);
