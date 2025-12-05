/**
 * Gazioğlu Elektrik - Main JavaScript
 * Handles header/footer loading, mobile menu, and mega menu functionality
 */

document.addEventListener('DOMContentLoaded', function() {
  initializeLayout();
  initializeMenus();
  initializeAccessibility();
});

/**
 * Initialize page layout by loading header and footer
 */
function initializeLayout() {
  // Load header
  const headerPlaceholder = document.getElementById('header-placeholder');
  if (headerPlaceholder) {
    fetch('partials/header.html')
      .then(response => response.text())
      .then(html => {
        headerPlaceholder.innerHTML = html;
        initializeMenusAfterLoad();
      })
      .catch(err => console.error('Error loading header:', err));
  }

  // Load footer
  const footerPlaceholder = document.getElementById('footer-placeholder');
  if (footerPlaceholder) {
    fetch('partials/footer.html')
      .then(response => response.text())
      .then(html => {
        footerPlaceholder.innerHTML = html;
      })
      .catch(err => console.error('Error loading footer:', err));
  }
}

/**
 * Initialize menus after header loads
 */
function initializeMenusAfterLoad() {
  initializeDesktopMenu();
  initializeMobileMenu();
}

/**
 * Initialize desktop mega menu
 */
function initializeDesktopMenu() {
  const megamenus = document.querySelectorAll('.megamenu');

  megamenus.forEach(menu => {
    const trigger = menu.querySelector('.megamenu-trigger');
    const content = menu.querySelector('.megamenu-content');

    if (!trigger || !content) return;

    // Handle click
    trigger.addEventListener('click', function(e) {
      e.preventDefault();
      content.classList.toggle('active');
    });

    // Handle keyboard
    trigger.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        content.classList.toggle('active');
      }

      // Arrow down to first item
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const firstLink = content.querySelector('a');
        if (firstLink) {
          firstLink.focus();
        }
      }
    });

    // Handle escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && content.classList.contains('active')) {
        content.classList.remove('active');
        trigger.focus();
      }
    });

    // Close on outside click
    document.addEventListener('click', function(e) {
      if (!menu.contains(e.target) && content.classList.contains('active')) {
        content.classList.remove('active');
      }
    });
  });
}

/**
 * Initialize mobile menu
 */
function initializeMobileMenu() {
  const mobileMenuTrigger = document.querySelector('.mobile-menu-trigger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
  const mobileMenuClose = document.querySelector('.mobile-menu-close');

  if (!mobileMenuTrigger || !mobileMenu) return;

  // Show mobile menu on button click
  mobileMenuTrigger.addEventListener('click', function() {
    mobileMenu.classList.add('active');
    mobileMenuOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  });

  // Close on close button
  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', function() {
      closeMobileMenu();
    });
  }

  // Close on overlay click
  mobileMenuOverlay.addEventListener('click', function() {
    closeMobileMenu();
  });

  // Close on link click
  const mobileMenuLinks = mobileMenu.querySelectorAll('.mobile-menu-link');
  mobileMenuLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      // Don't close for menu items with submenus
      if (!this.classList.contains('megamenu-trigger-mobile')) {
        closeMobileMenu();
      }
    });
  });

  // Handle mobile mega menu
  const mobileMenuExpandButtons = document.querySelectorAll('.megamenu-trigger-mobile');
  mobileMenuExpandButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const content = this.nextElementSibling;
      if (content && content.classList.contains('megamenu-content')) {
        content.classList.toggle('active');
      }
    });
  });

  // Trap focus in mobile menu
  mobileMenu.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeMobileMenu();
    }
  });

  function closeMobileMenu() {
    mobileMenu.classList.remove('active');
    mobileMenuOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/**
 * Initialize general menus
 */
function initializeMenus() {
  // This is called before header loads
  // Main functionality is in initializeMenusAfterLoad
}

/**
 * Initialize accessibility features
 */
function initializeAccessibility() {
  // Set initial display of mobile menu trigger based on viewport
  updateMenuVisibility();
  window.addEventListener('resize', updateMenuVisibility);

  // Skip to main content link
  addSkipLink();
}

/**
 * Update mobile menu trigger visibility
 */
function updateMenuVisibility() {
  const mobileMenuTrigger = document.querySelector('.mobile-menu-trigger');
  if (mobileMenuTrigger) {
    const isDesktop = window.matchMedia('(min-width: 992px)').matches;
    mobileMenuTrigger.style.display = isDesktop ? 'none' : 'block';
  }
}

/**
 * Add skip to main content link
 */
function addSkipLink() {
  if (!document.querySelector('.skip-to-main')) {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-to-main visually-hidden';
    skipLink.textContent = 'Skip to main content';
    skipLink.style.position = 'fixed';
    skipLink.style.top = '0';
    skipLink.style.left = '0';
    skipLink.style.zIndex = '10000';
    skipLink.style.padding = '8px 16px';
    skipLink.style.backgroundColor = '#001F3F';
    skipLink.style.color = 'white';

    skipLink.addEventListener('focus', function() {
      this.classList.remove('visually-hidden');
    });

    skipLink.addEventListener('blur', function() {
      this.classList.add('visually-hidden');
    });

    document.body.prepend(skipLink);
  }
}

/**
 * Utility function to handle keyboard navigation
 */
function handleKeyboardNavigation(selector) {
  const items = document.querySelectorAll(selector);

  items.forEach((item, index) => {
    item.addEventListener('keydown', function(e) {
      let nextItem = null;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextItem = items[index + 1] || items[0];
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nextItem = items[index - 1] || items[items.length - 1];
      } else if (e.key === 'Home') {
        e.preventDefault();
        nextItem = items[0];
      } else if (e.key === 'End') {
        e.preventDefault();
        nextItem = items[items.length - 1];
      }

      if (nextItem) {
        nextItem.focus();
      }
    });
  });
}

/**
 * Initialize when header/footer load
 */
document.addEventListener('DOMContentLoaded', function() {
  // Observe header for changes
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length) {
        const header = document.querySelector('.header');
        if (header && !window.headerInitialized) {
          window.headerInitialized = true;
          // Header is loaded, menus are initialized
        }
      }
    });
  });

  const headerPlaceholder = document.getElementById('header-placeholder');
  if (headerPlaceholder) {
    observer.observe(headerPlaceholder, {
      childList: true,
      subtree: true
    });
  }
});

// Smooth scroll for anchor links
document.addEventListener('click', function(e) {
  if (e.target.matches('a[href^="#"]')) {
    const href = e.target.getAttribute('href');
    if (href !== '#' && href !== '#!') {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }
});
