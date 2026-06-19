document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
  }

  // Sticky Navbar
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('navbar-scrolled');
    } else {
      navbar.classList.remove('navbar-scrolled');
    }
  });

  // Populate Categories Dropdown
  const dropdownMenu = document.querySelector('.dropdown-menu');
  const mobileSubmenu = document.querySelector('.mobile-submenu');
  if (window.CATEGORIES_DATA && window.CATEGORIES_DATA.length > 0) {
    let dropdownHtml = '';
    let mobileSubHtml = '';
    window.CATEGORIES_DATA.forEach(cat => {
      dropdownHtml += `<a href="products.html?cat=${cat.slug}" class="dropdown-item">${cat.name}</a>`;
      mobileSubHtml += `<a href="products.html?cat=${cat.slug}" class="mobile-sub-link">${cat.name}</a>`;
    });
    if (dropdownMenu) dropdownMenu.innerHTML = dropdownHtml;
    if (mobileSubmenu) mobileSubmenu.innerHTML = mobileSubHtml;
  }
});
