document.addEventListener('DOMContentLoaded', () => {
  const products = window.PRODUCTS_DATA || [];
  const categories = window.CATEGORIES_DATA || [];
  
  const urlParams = new URLSearchParams(window.location.search);
  let currentCatSlug = urlParams.get('cat');
  let currentSearch = '';
  let currentFuelType = '';
  let currentSort = '-createdAt';
  let currentPage = 1;
  const itemsPerPage = 12;

  const prodsGrid = document.querySelector('.prods-grid');
  const resultsCount = document.querySelector('.results-count');
  const categoryTabsContainer = document.querySelector('.category-tabs');
  const paginationContainer = document.querySelector('.pagination');
  const searchInput = document.querySelector('.filter-search');
  const fuelRadios = document.querySelectorAll('input[name="fuel"]');
  const sortSelect = document.querySelector('.sort-select');
  const clearBtn = document.querySelector('.clear-btn');

  function renderCategoryTabs() {
    if (!categoryTabsContainer) return;
    let currentCatId = null;
    if (currentCatSlug) {
      const cat = categories.find(c => c.slug === currentCatSlug);
      if (cat) currentCatId = cat._id;
    }
    let html = `<button class="cat-tab ${!currentCatId ? 'active' : ''}" data-id="">All Products</button>`;
    categories.forEach(cat => {
      html += `<button class="cat-tab ${currentCatId === cat._id ? 'active' : ''}" data-id="${cat._id}" data-slug="${cat.slug}">${cat.name}</button>`;
    });
    categoryTabsContainer.innerHTML = html;
    categoryTabsContainer.querySelectorAll('.cat-tab').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const slug = e.target.getAttribute('data-slug');
        currentCatSlug = slug || null;
        currentPage = 1;
        const newUrl = currentCatSlug ? "?cat=" + currentCatSlug : window.location.pathname;
        window.history.pushState({}, '', newUrl);
        renderCategoryTabs();
        renderProducts();
      });
    });
  }

  function getFilteredProducts() {
    let filtered = [...products];
    if (currentCatSlug) {
      const cat = categories.find(c => c.slug === currentCatSlug);
      if (cat) {
        filtered = filtered.filter(p => p.category && (p.category === cat._id || p.category._id === cat._id));
      }
    }
    if (currentSearch) {
      const term = currentSearch.toLowerCase();
      filtered = filtered.filter(p => 
        (p.name && p.name.toLowerCase().includes(term)) || 
        (p.brand && p.brand.toLowerCase().includes(term)) ||
        (p.description && p.description.toLowerCase().includes(term))
      );
    }
    if (currentFuelType) {
      filtered = filtered.filter(p => p.fuelTypes && p.fuelTypes.includes(currentFuelType));
    }
    filtered.sort((a, b) => {
      if (currentSort === 'name') return (a.name || '').localeCompare(b.name || '');
      if (currentSort === '-name') return (b.name || '').localeCompare(a.name || '');
      if (currentSort === '-views') return (b.views || 0) - (a.views || 0);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
    return filtered;
  }

  function renderProducts() {
    if (!prodsGrid) return;
    const filtered = getFilteredProducts();
    const total = filtered.length;
    const totalPages = Math.ceil(total / itemsPerPage);
    if (currentPage > totalPages) currentPage = Math.max(1, totalPages);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

    if (resultsCount) {
      resultsCount.textContent = "Showing " + paginated.length + " of " + total + " products";
    }

    if (paginated.length === 0) {
      prodsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
           <i class="fas fa-box-open" style="font-size: 48px; color: #cbd5e1; margin-bottom: 16px;"></i>
           <h3>No Products Found</h3>
           <p style="color: #64748b;">Try adjusting your filters or search term.</p>
        </div>`;
    } else {
      let html = '';
      paginated.forEach(p => {
        const image = p.images && p.images.length > 0 ? '.' + p.images[0] : 'assets/placeholder.png';
        const catName = p.category && typeof p.category === 'object' ? p.category.name : 
                        (categories.find(c => c._id === p.category)?.name || 'Category');
        
        let applications = '';
        if (p.applications && p.applications.length > 0) {
          applications = '<div class="product-applications">' + p.applications.slice(0, 3).map(a => `<span class="app-tag">${a}</span>`).join('') + '</div>';
        }

        html += `
          <div class="product-card">
            ${p.isFeatured ? '<span class="product-badge badge-red">Featured</span>' : ''}
            <div class="product-image-wrap">
              <img src="${image}" alt="${p.name || ''}" class="product-img" onerror="this.src='assets/placeholder.png'">
            </div>
            <div class="product-card-body">
              <div class="product-category-tag"><i class="fas fa-fire"></i> ${catName}</div>
              <h3 class="product-name">${p.name || ''}</h3>
              <p class="product-short-desc">${p.shortDesc || ''}</p>
              <div class="product-meta">
                ${p.powerRange && p.powerRange.max > 0 ? `<span class="meta-item"><i class="fas fa-bolt"></i> ${p.powerRange.min}–${p.powerRange.max} kW</span>` : ''}
                ${p.fuelTypes && p.fuelTypes.length > 0 ? `<span class="meta-item"><i class="fas fa-gas-pump"></i> ${p.fuelTypes.slice(0, 2).join(' / ')}</span>` : ''}
              </div>
              <a href="product-detail.html?slug=${p.slug}" class="product-card-btn">
                <span>View Details</span> <i class="fas fa-arrow-right"></i>
              </a>
            </div>
          </div>
        `;
      });
      prodsGrid.innerHTML = html;
    }
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (!paginationContainer) return;
    if (totalPages <= 1) {
      paginationContainer.innerHTML = '';
      return;
    }
    let html = `<button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>← Prev</button>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn ${currentPage === i ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    html += `<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Next →</button>`;
    paginationContainer.innerHTML = html;
    paginationContainer.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (e.target.disabled) return;
        const newPage = parseInt(e.target.getAttribute('data-page'));
        if (!isNaN(newPage)) {
          currentPage = newPage;
          renderProducts();
          window.scrollTo({ top: 300, behavior: 'smooth' });
        }
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      currentPage = 1;
      renderProducts();
    });
  }

  if (fuelRadios.length > 0) {
    fuelRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        currentFuelType = e.target.value;
        currentPage = 1;
        renderProducts();
      });
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      currentPage = 1;
      renderProducts();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      currentSearch = '';
      currentFuelType = '';
      if (fuelRadios[0]) fuelRadios[0].checked = true;
      currentPage = 1;
      renderProducts();
    });
  }

  renderCategoryTabs();
  renderProducts();
});
