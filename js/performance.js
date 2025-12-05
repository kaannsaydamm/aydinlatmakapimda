/**
 * Performance Optimization
 * - Lazy loading images
 * - Deferred script loading
 */

document.addEventListener('DOMContentLoaded', function() {
  initializeLazyLoading();
  optimizeImages();
});

/**
 * Initialize lazy loading for images
 */
function initializeLazyLoading() {
  // Use Intersection Observer API for lazy loading
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          
          // Load the actual image
          if (img.dataset.src) {
            img.src = img.dataset.src;
          }
          
          // Load the srcset
          if (img.dataset.srcset) {
            img.srcset = img.dataset.srcset;
          }
          
          img.classList.remove('lazy');
          img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    }, {
      rootMargin: '50px' // Start loading 50px before image enters viewport
    });

    // Observe all lazy images
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => {
      imageObserver.observe(img);
    });
  } else {
    // Fallback for browsers without IntersectionObserver
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => {
      img.src = img.dataset.src;
      if (img.dataset.srcset) {
        img.srcset = img.dataset.srcset;
      }
    });
  }
}

/**
 * Optimize images - add loading attribute
 */
function optimizeImages() {
  const images = document.querySelectorAll('img');
  
  images.forEach(img => {
    // Add loading="lazy" attribute for native lazy loading
    if (!img.getAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
    
    // Add alt text if missing
    if (!img.getAttribute('alt')) {
      img.setAttribute('alt', 'Gazioğlu Elektrik');
    }
  });
}

/**
 * Preload critical resources
 */
function preloadCriticalResources() {
  // Preload critical images
  const criticalImages = document.querySelectorAll('img.hero-image, img.critical');
  criticalImages.forEach(img => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    if (img.src) {
      link.href = img.src;
    } else if (img.dataset.src) {
      link.href = img.dataset.src;
    }
    document.head.appendChild(link);
  });
}

/**
 * Defer non-critical CSS
 */
function deferNonCriticalCSS() {
  const stylesheets = document.querySelectorAll('link[rel="stylesheet"]');
  
  stylesheets.forEach(link => {
    if (!link.media || link.media === 'all') {
      // Skip main stylesheet, process others
      if (!link.href.includes('style.min.css')) {
        link.media = 'print';
        link.onload = function() {
          this.media = 'all';
        };
      }
    }
  });
}

/**
 * Optimize font loading
 */
function optimizeFontLoading() {
  // Use font-display: swap to prevent FOIT
  // This should be in CSS, but we can add it dynamically if needed
  
  // Preload critical fonts if any
  const fonts = document.querySelectorAll('link[rel="preload"][as="font"]');
  fonts.forEach(font => {
    font.crossOrigin = 'anonymous';
  });
}

/**
 * Monitor Core Web Vitals
 */
function monitorWebVitals() {
  // Largest Contentful Paint
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (window.gtag) {
          window.gtag('event', 'page_view', {
            'event_category': 'web_vitals',
            'value': Math.round(lastEntry.renderTime || lastEntry.loadTime),
            'event_label': 'LCP',
            'non_interaction': true
          });
        }
      });
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (e) {
      console.log('LCP observer not supported');
    }
  }

  // First Input Delay / Interaction to Next Paint
  if ('PerformanceEventTiming' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const delay = entry.processingDuration;
          if (window.gtag) {
            window.gtag('event', 'page_view', {
              'event_category': 'web_vitals',
              'value': Math.round(delay),
              'event_label': 'INP',
              'non_interaction': true
            });
          }
        }
      });
      observer.observe({ entryTypes: ['first-input'], durable: true });
    } catch (e) {
      console.log('INP observer not supported');
    }
  }
}

// Initialize performance monitoring
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() {
    preloadCriticalResources();
    optimizeFontLoading();
    monitorWebVitals();
  });
} else {
  preloadCriticalResources();
  optimizeFontLoading();
  monitorWebVitals();
}
