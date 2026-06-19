document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');
  const products = window.PRODUCTS_DATA || [];
  const categories = window.CATEGORIES_DATA || [];

  const loading = document.getElementById('loading-indicator');
  const error = document.getElementById('error-indicator');
  const content = document.getElementById('product-content');

  if (!slug || products.length === 0) {
    loading.style.display = 'none';
    error.style.display = 'flex';
    return;
  }

  const product = products.find(p => p.slug === slug);

  if (!product) {
    loading.style.display = 'none';
    error.style.display = 'flex';
    return;
  }

  // Populate data
  loading.style.display = 'none';
  content.style.display = 'block';

  let catObj = null;
  if (product.category) {
    if (typeof product.category === 'object') {
      catObj = product.category;
    } else {
      catObj = categories.find(c => c._id === product.category);
    }
  }

  if (catObj) {
    const bcCat = document.getElementById('bc-category');
    bcCat.textContent = catObj.name;
    bcCat.href = 'products.html?cat=' + catObj.slug;
  } else {
    document.getElementById('bc-category').style.display = 'none';
  }

  document.getElementById('bc-name').textContent = product.name;
  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-short-desc').textContent = product.shortDesc || '';
  document.getElementById('product-brand').textContent = product.brand || 'RIELLO';
  
  document.getElementById('btn-enquire').href = 'contact.html?product=' + encodeURIComponent(product.name || '');

  // Images
  const getImageUrl = (img) => {
    if (img && !img.includes('riello.com')) {
      return img.startsWith('http') ? img : '.' + img; // Use local relative uploads
    }
    return 'assets/placeholder.png';
  };

  const mainImage = document.getElementById('main-image');
  let currentImages = product.images || [];
  if (currentImages.length > 0) {
    mainImage.src = getImageUrl(currentImages[0]);
  } else {
    mainImage.src = 'assets/placeholder.png';
  }

  const thumbCont = document.getElementById('thumbnails-container');
  if (currentImages.length > 1) {
    let thumbHtml = '';
    currentImages.forEach((img, i) => {
      thumbHtml += `<div class="thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
        <img src="${getImageUrl(img)}" alt="thumb">
      </div>`;
    });
    thumbCont.innerHTML = thumbHtml;
    
    thumbCont.querySelectorAll('.thumb').forEach(th => {
      th.addEventListener('click', () => {
        thumbCont.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
        th.classList.add('active');
        mainImage.src = getImageUrl(currentImages[parseInt(th.getAttribute('data-index'))]);
      });
    });
  } else {
    thumbCont.style.display = 'none';
  }

  // Quick specs
  let quickHtml = '';
  if (product.applications && product.applications.length > 0) {
    quickHtml += `<div class="dsq-col"><div class="dsq-label">Applications</div><ul class="dsq-list">`;
    product.applications.slice(0, 4).forEach(a => quickHtml += `<li>• ${a}</li>`);
    quickHtml += `</ul></div>`;
  }
  if (product.fuelTypes && product.fuelTypes.length > 0) {
    quickHtml += `<div class="dsq-col"><div class="dsq-label">Fuel Types</div><ul class="dsq-list">`;
    product.fuelTypes.slice(0, 4).forEach(a => quickHtml += `<li>• ${a}</li>`);
    quickHtml += `</ul></div>`;
  }
  document.getElementById('specs-quick').innerHTML = quickHtml;

  if (product.powerRange && product.powerRange.max > 0) {
    const pb = document.getElementById('power-badge');
    pb.innerHTML = `<i class="fas fa-bolt" style="margin-right: 6px;"></i> Power Range: <strong>${product.powerRange.min} – ${product.powerRange.max} kW</strong>`;
    pb.style.display = 'block';
  }

  // Tabs
  document.getElementById('overview-desc').textContent = product.description || product.shortDesc || '';
  document.getElementById('why-choose-title').textContent = 'Why Choose ' + product.name + '?';

  if (product.features && product.features.length > 0) {
    document.getElementById('tab-features').style.display = 'inline-block';
    let fh = '';
    product.features.forEach(f => {
      fh += `<div class="feature-item"><div class="fi-icon"><i class="fas fa-check-circle" style="color: var(--green)"></i></div><span>${f}</span></div>`;
    });
    document.getElementById('features-grid').innerHTML = fh;
  }

  if (product.specs && product.specs.length > 0) {
    document.getElementById('tab-specs').style.display = 'inline-block';
    let sh = '';
    product.specs.forEach(s => {
      sh += `<tr><td class="spec-label">${s.label}</td><td class="spec-value">${s.value}</td></tr>`;
    });
    document.getElementById('specs-tbody').innerHTML = sh;
  }

  if (product.applications && product.applications.length > 0) {
    document.getElementById('tab-apps').style.display = 'inline-block';
    let ah = '';
    product.applications.forEach(a => {
      ah += `<div class="app-item"><div class="app-icon"><i class="fas fa-industry"></i></div><span>${a}</span></div>`;
    });
    document.getElementById('apps-grid').innerHTML = ah;
  }

  // Tab switching
  document.querySelectorAll('.detail-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.detail-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
      btn.classList.add('active');
      document.getElementById('pane-' + btn.getAttribute('data-target')).style.display = 'block';
    });
  });

  // Modal
  const modal = document.getElementById('fullscreen-modal');
  const modalImg = document.getElementById('fullscreen-img');
  mainImage.addEventListener('click', () => {
    modalImg.src = mainImage.src;
    modal.style.display = 'flex';
  });
  document.getElementById('close-modal').addEventListener('click', () => {
    modal.style.display = 'none';
  });
  modal.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  modalImg.addEventListener('click', (e) => e.stopPropagation());
});
