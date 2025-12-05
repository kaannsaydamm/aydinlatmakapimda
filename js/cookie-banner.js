/**
 * KVKK / Cookie Consent Banner
 * Stores consent in localStorage
 */

document.addEventListener('DOMContentLoaded', function() {
  initializeCookieBanner();
});

function initializeCookieBanner() {
  // Check if user has already consented
  if (localStorage.getItem('gazioglu_cookie_consent')) {
    return;
  }

  // Create and show banner
  createCookieBanner();
}

function createCookieBanner() {
  const banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.style.cssText = `
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: #001F3F;
    color: white;
    padding: 20px;
    font-size: 14px;
    z-index: 998;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.3);
  `;

  const innerContent = document.createElement('div');
  innerContent.style.cssText = `
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  `;

  const textDiv = document.createElement('div');
  textDiv.style.cssText = `
    flex: 1;
    min-width: 250px;
  `;
  textDiv.innerHTML = `
    <p style="margin: 0 0 10px 0; font-weight: 600;">Çerez Politikası</p>
    <p style="margin: 0; line-height: 1.5;">
      Web sitemizde deneyiminizi geliştirmek için çerezleri kullanıyoruz. 
      <a href="/privacy.html" style="color: #FF6600; text-decoration: none;">Gizlilik Politikası</a> ve 
      <a href="/kvkk.html" style="color: #FF6600; text-decoration: none;">KVKK</a> hakkında bilgi almak için tıklayınız.
    </p>
  `;

  const buttonsDiv = document.createElement('div');
  buttonsDiv.style.cssText = `
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  `;

  const rejectBtn = document.createElement('button');
  rejectBtn.textContent = 'Reddet';
  rejectBtn.style.cssText = `
    padding: 10px 20px;
    background-color: transparent;
    border: 1px solid #FF6600;
    color: #FF6600;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
  `;
  rejectBtn.addEventListener('mouseover', function() {
    this.style.backgroundColor = 'rgba(255, 102, 0, 0.1)';
  });
  rejectBtn.addEventListener('mouseout', function() {
    this.style.backgroundColor = 'transparent';
  });
  rejectBtn.addEventListener('click', function() {
    closeCookieBanner('rejected');
  });

  const acceptBtn = document.createElement('button');
  acceptBtn.textContent = 'Kabul Et';
  acceptBtn.style.cssText = `
    padding: 10px 20px;
    background-color: #FF6600;
    border: none;
    color: white;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
  `;
  acceptBtn.addEventListener('mouseover', function() {
    this.style.backgroundColor = '#E55A00';
  });
  acceptBtn.addEventListener('mouseout', function() {
    this.style.backgroundColor = '#FF6600';
  });
  acceptBtn.addEventListener('click', function() {
    closeCookieBanner('accepted');
  });

  buttonsDiv.appendChild(rejectBtn);
  buttonsDiv.appendChild(acceptBtn);

  innerContent.appendChild(textDiv);
  innerContent.appendChild(buttonsDiv);
  banner.appendChild(innerContent);

  document.body.appendChild(banner);

  // Adjust body bottom padding to avoid content overlap
  document.body.style.paddingBottom = '150px';
}

function closeCookieBanner(status) {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  // Record consent in localStorage
  localStorage.setItem('gazioglu_cookie_consent', JSON.stringify({
    status: status,
    timestamp: new Date().toISOString()
  }));

  // Analytics tracking
  if (window.gtag && status === 'accepted') {
    window.gtag('consent', 'update', {
      'analytics_storage': 'granted',
      'ad_storage': 'granted'
    });
  }

  // Remove banner with animation
  banner.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  banner.style.opacity = '0';
  banner.style.transform = 'translateY(20px)';

  setTimeout(() => {
    banner.remove();
    document.body.style.paddingBottom = '0';
  }, 300);
}

/**
 * Get cookie consent status
 */
function getCookieConsent() {
  const consent = localStorage.getItem('gazioglu_cookie_consent');
  if (!consent) return null;
  
  try {
    return JSON.parse(consent);
  } catch (e) {
    return null;
  }
}

/**
 * Check if user has accepted cookies
 */
function hasConsentedToCookies() {
  const consent = getCookieConsent();
  return consent && consent.status === 'accepted';
}

// Expose globally
window.getCookieConsent = getCookieConsent;
window.hasConsentedToCookies = hasConsentedToCookies;
