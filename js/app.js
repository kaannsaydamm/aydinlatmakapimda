/**
 * Aydınlat Kapımda - Main Application JavaScript
 * Handles navigation, responsive behaviors, and interactive components
 */

// Application State
const AppState = {
  isMobileMenuOpen: false,
  cartItemCount: 0,
  searchQuery: '',
  isDarkMode: false,
  scrollY: 0
};

// DOM Elements Cache
const Elements = {
  mobileMenuButton: null,
  mobileMenu: null,
  cartButtons: [],
  searchButtons: [],
  accountButtons: [],
  newsletterForm: null,
  skipLink: null,
  header: null
};

/**
 * Initialize the application
 */
function init() {
  cacheElements();
  setupEventListeners();
  setupAccessibilityEnhancements();
  setupResponsiveBehaviors();
  console.log('Aydınlat Kapımda app initialized');
}

/**
 * Cache frequently used DOM elements
 */
function cacheElements() {
  Elements.mobileMenuButton = document.getElementById('mobile-menu-button');
  Elements.mobileMenu = document.getElementById('mobile-menu');
  Elements.cartButtons = document.querySelectorAll('[aria-label*="Cart"]');
  Elements.searchButtons = document.querySelectorAll('[aria-label*="Search"]');
  Elements.accountButtons = document.querySelectorAll('[aria-label*="Account"]');
  Elements.newsletterForm = document.querySelector('form');
  Elements.skipLink = document.querySelector('a[href="#main-content"]');
  Elements.header = document.querySelector('header');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Mobile menu toggle
  if (Elements.mobileMenuButton && Elements.mobileMenu) {
    Elements.mobileMenuButton.addEventListener('click', toggleMobileMenu);
  }

  // Cart functionality
  Elements.cartButtons.forEach(button => {
    button.addEventListener('click', handleCartClick);
  });

  // Search functionality
  Elements.searchButtons.forEach(button => {
    button.addEventListener('click', handleSearchClick);
  });

  // Account functionality
  Elements.accountButtons.forEach(button => {
    button.addEventListener('click', handleAccountClick);
  });

  // Newsletter form
  if (Elements.newsletterForm) {
    Elements.newsletterForm.addEventListener('submit', handleNewsletterSubmit);
  }

  // Skip link
  if (Elements.skipLink) {
    Elements.skipLink.addEventListener('click', handleSkipLink);
  }

  // Scroll events
  window.addEventListener('scroll', handleScroll);
  window.addEventListener('resize', handleResize);

  // Keyboard navigation
  document.addEventListener('keydown', handleKeyboardNavigation);
}

/**
 * Setup accessibility enhancements
 */
function setupAccessibilityEnhancements() {
  // Focus trap for mobile menu
  setupFocusTrap(Elements.mobileMenu);

  // Announce dynamic content changes
  setupLiveRegions();

  // Enhanced keyboard navigation
  enhanceKeyboardNavigation();

  // Screen reader announcements
  setupScreenReaderAnnouncements();
}

/**
 * Setup responsive behaviors
 */
function setupResponsiveBehaviors() {
  // Handle initial viewport setup
  handleResize();

  // Setup touch gestures for mobile
  setupTouchGestures();

  // Setup intersection observer for animations
  setupIntersectionObserver();
}

/**
 * Toggle mobile menu
 */
function toggleMobileMenu() {
  const isOpen = !AppState.isMobileMenuOpen;
  
  AppState.isMobileMenuOpen = isOpen;
  
  if (Elements.mobileMenu) {
    Elements.mobileMenu.classList.toggle('hidden');
    Elements.mobileMenu.classList.toggle('mobile-menu-enter');
    
    // Update ARIA attributes
    if (Elements.mobileMenuButton) {
      Elements.mobileMenuButton.setAttribute('aria-expanded', isOpen.toString());
    }
  }

  // Prevent body scroll when menu is open
  if (isOpen) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }

  // Announce to screen readers
  announceToScreenReader(isOpen ? 'Mobile menu opened' : 'Mobile menu closed');
}

/**
 * Handle cart button clicks
 */
function handleCartClick(event) {
  event.preventDefault();
  
  // Placeholder for cart functionality
  console.log('Cart clicked');
  
  // Update cart item count (placeholder)
  updateCartItemCount(AppState.cartItemCount + 1);
  
  // Show cart feedback
  showCartFeedback();
}

/**
 * Handle search button clicks
 */
function handleSearchClick(event) {
  event.preventDefault();
  
  // Placeholder for search functionality
  console.log('Search clicked');
  
  // Focus search input or open search modal
  openSearchModal();
}

/**
 * Handle account button clicks
 */
function handleAccountClick(event) {
  event.preventDefault();
  
  // Placeholder for account functionality
  console.log('Account clicked');
  
  // Open account modal or navigate to account page
  navigateToAccount();
}

/**
 * Handle newsletter form submission
 */
function handleNewsletterSubmit(event) {
  event.preventDefault();
  
  const emailInput = event.target.querySelector('input[type="email"]');
  const email = emailInput?.value;
  
  if (email && validateEmail(email)) {
    // Placeholder for newsletter subscription
    console.log('Newsletter subscription:', email);
    
    // Show success message
    showNewsletterSuccess();
    
    // Reset form
    if (emailInput) {
      emailInput.value = '';
    }
  } else {
    // Show error message
    showNewsletterError();
  }
}

/**
 * Handle skip link click
 */
function handleSkipLink(event) {
  event.preventDefault();
  
  const targetId = event.target.getAttribute('href').substring(1);
  const targetElement = document.getElementById(targetId);
  
  if (targetElement) {
    targetElement.focus();
    targetElement.scrollIntoView();
  }
}

/**
 * Handle scroll events
 */
function handleScroll() {
  const currentScrollY = window.scrollY;
  const scrollDirection = currentScrollY > AppState.scrollY ? 'down' : 'up';
  
  AppState.scrollY = currentScrollY;
  
  // Hide/show header on scroll
  if (Elements.header) {
    if (scrollDirection === 'down' && currentScrollY > 100) {
      Elements.header.style.transform = 'translateY(-100%)';
    } else {
      Elements.header.style.transform = 'translateY(0)';
    }
  }
  
  // Update active navigation based on scroll position
  updateActiveNavigation();
}

/**
 * Handle resize events
 */
function handleResize() {
  const isMobile = window.innerWidth < 768;
  
  // Close mobile menu on desktop
  if (!isMobile && AppState.isMobileMenuOpen) {
    toggleMobileMenu();
  }
  
  // Update responsive behaviors
  updateResponsiveBehaviors(isMobile);
}

/**
 * Handle keyboard navigation
 */
function handleKeyboardNavigation(event) {
  switch (event.key) {
    case 'Escape':
      // Close mobile menu if open
      if (AppState.isMobileMenuOpen) {
        toggleMobileMenu();
      }
      // Close modals if open
      closeAllModals();
      break;
    
    case '/':
      // Focus search input
      if (!event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        focusSearchInput();
      }
      break;
  }
}

/**
 * Setup focus trap for mobile menu
 */
function setupFocusTrap(element) {
  if (!element) return;
  
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  });
}

/**
 * Setup live regions for screen readers
 */
function setupLiveRegions() {
  // Create a live region for announcements
  const liveRegion = document.createElement('div');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');
  liveRegion.className = 'sr-only';
  liveRegion.id = 'live-region';
  document.body.appendChild(liveRegion);
}

/**
 * Enhance keyboard navigation
 */
function enhanceKeyboardNavigation() {
  // Add keyboard support to product cards
  const productCards = document.querySelectorAll('article[role="article"]');
  
  productCards.forEach(card => {
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });
}

/**
 * Setup screen reader announcements
 */
function setupScreenReaderAnnouncements() {
  // Add announcements for dynamic content
  const announcementQueue = [];
  let isAnnouncing = false;
  
  window.announceToScreenReader = (message) => {
    announcementQueue.push(message);
    
    if (!isAnnouncing) {
      processAnnouncementQueue();
    }
  };
  
  function processAnnouncementQueue() {
    if (announcementQueue.length === 0) {
      isAnnouncing = false;
      return;
    }
    
    isAnnouncing = true;
    const message = announcementQueue.shift();
    const liveRegion = document.getElementById('live-region');
    
    if (liveRegion) {
      liveRegion.textContent = message;
      
      setTimeout(() => {
        liveRegion.textContent = '';
        processAnnouncementQueue();
      }, 1000);
    }
  }
}

/**
 * Setup touch gestures for mobile
 */
function setupTouchGestures() {
  let touchStartX = 0;
  let touchStartY = 0;
  
  document.addEventListener('touchstart', (event) => {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  });
  
  document.addEventListener('touchend', (event) => {
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Swipe to close mobile menu
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (deltaX > 0 && AppState.isMobileMenuOpen) {
        toggleMobileMenu();
      }
    }
  });
}

/**
 * Setup intersection observer for animations
 */
function setupIntersectionObserver() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
      }
    });
  }, observerOptions);
  
  // Observe sections for animations
  document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
  });
}

/**
 * Update cart item count
 */
function updateCartItemCount(count) {
  AppState.cartItemCount = count;
  
  Elements.cartButtons.forEach(button => {
    const badge = button.querySelector('span');
    if (badge) {
      badge.textContent = count;
    }
  });
}

/**
 * Show cart feedback
 */
function showCartFeedback() {
  // Placeholder for cart feedback animation
  console.log('Item added to cart');
  announceToScreenReader('Item added to cart');
}

/**
 * Open search modal
 */
function openSearchModal() {
  // Placeholder for search modal
  console.log('Opening search modal');
  announceToScreenReader('Search modal opened');
}

/**
 * Navigate to account
 */
function navigateToAccount() {
  // Placeholder for account navigation
  console.log('Navigating to account');
  announceToScreenReader('Navigating to account page');
}

/**
 * Validate email format
 */
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Show newsletter success message
 */
function showNewsletterSuccess() {
  // Placeholder for success message
  console.log('Newsletter subscription successful');
  announceToScreenReader('Successfully subscribed to newsletter');
}

/**
 * Show newsletter error message
 */
function showNewsletterError() {
  // Placeholder for error message
  console.log('Newsletter subscription failed');
  announceToScreenReader('Failed to subscribe to newsletter');
}

/**
 * Update active navigation based on scroll position
 */
function updateActiveNavigation() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY = window.scrollY + 100;
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionId = section.getAttribute('id');
    
    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      // Update active navigation link
      const navLink = document.querySelector(`a[href="#${sectionId}"]`);
      if (navLink) {
        // Remove active class from all links
        document.querySelectorAll('nav a').forEach(link => {
          link.classList.remove('text-blue-600', 'font-semibold');
        });
        
        // Add active class to current link
        navLink.classList.add('text-blue-600', 'font-semibold');
      }
    }
  });
}

/**
 * Update responsive behaviors
 */
function updateResponsiveBehaviors(isMobile) {
  // Add/remove mobile-specific classes
  document.body.classList.toggle('is-mobile', isMobile);
  document.body.classList.toggle('is-desktop', !isMobile);
}

/**
 * Close all modals
 */
function closeAllModals() {
  // Placeholder for closing modals
  console.log('Closing all modals');
}

/**
 * Focus search input
 */
function focusSearchInput() {
  // Placeholder for focusing search input
  console.log('Focusing search input');
}

/**
 * Announce message to screen readers
 */
function announceToScreenReader(message) {
  if (window.announceToScreenReader) {
    window.announceToScreenReader(message);
  } else {
    console.log('Screen reader announcement:', message);
  }
}

// Initialize the application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Export for potential module usage
export {
  AppState,
  Elements,
  toggleMobileMenu,
  updateCartItemCount,
  announceToScreenReader
};