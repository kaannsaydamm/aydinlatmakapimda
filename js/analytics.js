/**
 * Google Tag Manager and Facebook Pixel Integration
 * Configuration via data-env attributes on html element
 */

document.addEventListener('DOMContentLoaded', function() {
  initializeGoogleTagManager();
  initializeFacebookPixel();
});

/**
 * Initialize Google Tag Manager
 * Configure via: <html data-gtm-id="GTM-XXXXXXX">
 */
function initializeGoogleTagManager() {
  const htmlElement = document.documentElement;
  const gtmId = htmlElement.getAttribute('data-gtm-id') || getConfigValue('GTM_ID');

  if (!gtmId) {
    console.log('GTM ID not configured. Set data-gtm-id on html element or GTM_ID in config.');
    return;
  }

  // GTM script
  const gtmScript = document.createElement('script');
  gtmScript.async = true;
  gtmScript.src = `https://www.googletagmanager.com/gtag/js?id=${gtmId}`;
  document.head.insertBefore(gtmScript, document.head.firstChild);

  // GTM initialization
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', gtmId, {
    'page_path': window.location.pathname,
    'page_title': document.title
  });

  // Track page view
  trackPageView();
}

/**
 * Initialize Facebook Pixel
 * Configure via: <html data-fb-pixel-id="1234567890">
 */
function initializeFacebookPixel() {
  const htmlElement = document.documentElement;
  const pixelId = htmlElement.getAttribute('data-fb-pixel-id') || getConfigValue('FB_PIXEL_ID');

  if (!pixelId) {
    console.log('Facebook Pixel ID not configured. Set data-fb-pixel-id on html element or FB_PIXEL_ID in config.');
    return;
  }

  // Facebook Pixel code
  !function(f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function() {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', pixelId);
  fbq('track', 'PageView');

  // Create Facebook Pixel noscript fallback
  const noscript = document.createElement('noscript');
  noscript.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1" />`;
  document.body.appendChild(noscript);
}

/**
 * Track page view in GTM
 */
function trackPageView() {
  if (window.gtag) {
    window.gtag('event', 'page_view', {
      'page_path': window.location.pathname,
      'page_title': document.title,
      'page_location': window.location.href
    });
  }
}

/**
 * Track form submission
 */
function trackFormSubmission(formName) {
  if (window.gtag) {
    window.gtag('event', 'form_submit', {
      'form_name': formName
    });
  }
  
  if (window.fbq) {
    fbq('track', 'Lead', {
      'form_type': formName
    });
  }
}

/**
 * Track product view (for use on product pages)
 */
function trackProductView(productData) {
  if (window.gtag) {
    window.gtag('event', 'view_item', {
      'items': [{
        'item_id': productData.id,
        'item_name': productData.name,
        'item_category': productData.category,
        'price': productData.price,
        'currency': 'TRY'
      }]
    });
  }
  
  if (window.fbq) {
    fbq('track', 'ViewContent', {
      'content_id': productData.id,
      'content_name': productData.name,
      'content_type': 'product',
      'value': productData.price,
      'currency': 'TRY'
    });
  }
}

/**
 * Get configuration value from various sources
 */
function getConfigValue(key) {
  // Check window config
  if (window.gaziogluConfig && window.gaziogluConfig[key]) {
    return window.gaziogluConfig[key];
  }
  
  // Check localStorage
  const stored = localStorage.getItem('gazioglu_' + key);
  if (stored) return stored;
  
  return null;
}

// Expose tracking functions globally
window.trackFormSubmission = trackFormSubmission;
window.trackProductView = trackProductView;
