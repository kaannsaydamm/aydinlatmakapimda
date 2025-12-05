# Gazioğlu Elektrik - Configuration Guide

This document explains how to configure various features of the website without modifying code.

## Table of Contents
1. [Google Tag Manager (GTM)](#google-tag-manager-gtm)
2. [Facebook Pixel](#facebook-pixel)
3. [WhatsApp Widget](#whatsapp-widget)
4. [Contact Forms](#contact-forms)
5. [Cookie Banner](#cookie-banner)
6. [Performance Optimization](#performance-optimization)

---

## Google Tag Manager (GTM)

### Configuration Methods

#### Method 1: HTML Attribute (Recommended)
Add the GTM ID directly to the `<html>` tag in each HTML file:

```html
<html lang="tr" data-gtm-id="GTM-XXXXXXX">
```

Replace `GTM-XXXXXXX` with your Google Tag Manager ID.

#### Method 2: JavaScript Configuration Object
Add this to the `<head>` section before other scripts:

```html
<script>
  window.gaziogluConfig = {
    GTM_ID: 'GTM-XXXXXXX'
  };
</script>
```

#### Method 3: LocalStorage
You can set the GTM ID in browser localStorage:

```javascript
localStorage.setItem('gazioglu_GTM_ID', 'GTM-XXXXXXX');
```

### Getting Your GTM ID
1. Go to [Google Tag Manager](https://tagmanager.google.com/)
2. Create a new container
3. Copy your GTM ID (format: GTM-XXXXXXX)
4. Add it using one of the methods above

### Tracked Events
- Page views (automatic)
- Form submissions
- Product views
- Custom events via `window.trackFormSubmission()` or `window.trackProductView()`

---

## Facebook Pixel

### Configuration Methods

#### Method 1: HTML Attribute (Recommended)
Add the Pixel ID to the `<html>` tag:

```html
<html lang="tr" data-fb-pixel-id="1234567890">
```

Replace `1234567890` with your Facebook Pixel ID.

#### Method 2: JavaScript Configuration Object
```html
<script>
  window.gaziogluConfig = {
    FB_PIXEL_ID: '1234567890'
  };
</script>
```

#### Method 3: LocalStorage
```javascript
localStorage.setItem('gazioglu_FB_PIXEL_ID', '1234567890');
```

### Getting Your Pixel ID
1. Go to [Meta Business Suite](https://business.facebook.com)
2. Navigate to Events Manager
3. Create a new Pixel or use existing one
4. Copy your Pixel ID
5. Add it using one of the methods above

### Tracked Events
- PageView (automatic)
- Lead (form submissions)
- ViewContent (product views)

---

## WhatsApp Widget

### Configuration Methods

#### Method 1: HTML Attributes (Recommended)
Add configuration to the `<html>` tag:

```html
<html lang="tr" 
      data-whatsapp-phone="+905551234567"
      data-whatsapp-message="Merhaba, size nasıl yardımcı olabilirim?"
      data-whatsapp-position="bottom-right"
      data-whatsapp-enabled="true">
```

#### Method 2: JavaScript Configuration Object
```html
<script>
  window.gaziogluConfig = {
    whatsapp: {
      phone: '+905551234567',
      message: 'Merhaba, size nasıl yardımcı olabilirim?',
      position: 'bottom-right',
      enabled: true
    }
  };
</script>
```

### Configuration Options

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `phone` | string | +905551234567 | WhatsApp phone number (include country code) |
| `message` | string | Default greeting | Pre-filled message when user opens WhatsApp |
| `position` | string | bottom-right | Widget position: `bottom-right`, `bottom-left`, `top-right`, `top-left` |
| `enabled` | boolean | true | Enable/disable the widget |

### Example Configurations

**Turkish Support:**
```html
data-whatsapp-phone="+90-212-555-0123"
data-whatsapp-message="Merhaba! Gazioğlu Elektrik müşteri hizmetleri. Size nasıl yardımcı olabilirim?"
```

**English Support:**
```html
data-whatsapp-phone="+90-212-555-0123"
data-whatsapp-message="Hello! Gazioğlu Elektrik customer support. How can I help you?"
```

### Disable Widget
Set `data-whatsapp-enabled="false"` on the html tag:
```html
<html lang="tr" data-whatsapp-enabled="false">
```

---

## Contact Forms

### Setup Formspree (Recommended)

1. Go to [Formspree.io](https://formspree.io)
2. Sign up and create a new project
3. Create two forms:
   - One for general contact form
   - One for complaints/returns
4. Copy the form action URLs

### Update Form Actions in contact.html

Find these lines in `contact.html` and replace `YOUR_FORM_ID`:

```html
<!-- Contact Form -->
<form id="contactForm" name="contact" action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
  ...
</form>

<!-- Complaint Form -->
<form id="complaintForm" name="complaint" action="https://formspree.io/f/YOUR_COMPLAINT_FORM_ID" method="POST">
  ...
</form>
```

Replace `YOUR_FORM_ID` and `YOUR_COMPLAINT_FORM_ID` with your actual Formspree form IDs.

### Alternative: Netlify Forms

If using Netlify for hosting:

1. Add `netlify` attribute to forms:
```html
<form netlify name="contact">
```

2. The form will work automatically without needing an action URL

### Form Features
- Client-side validation
- Required field checking
- Email format validation
- Phone number format validation
- Success/error messaging
- Automatic form reset on success

---

## Cookie Banner

### Customization

The cookie banner displays automatically on first visit. Users can:
- Accept cookies
- Reject cookies
- View Privacy Policy
- View KVKK page

### Check Consent Status

Use these functions in JavaScript:

```javascript
// Get full consent object
const consent = getCookieConsent();
// Returns: { status: 'accepted' or 'rejected', timestamp: '2024-...' }

// Check if user consented
if (hasConsentedToCookies()) {
  // Enable tracking
}
```

### Styling

The cookie banner uses inline CSS and can be customized by editing `js/cookie-banner.js`.

### Stored Data

Consent is stored in localStorage:
```javascript
localStorage.getItem('gazioglu_cookie_consent');
```

---

## Performance Optimization

### Features Enabled

1. **Lazy Loading**: Images are lazy-loaded using Intersection Observer
2. **Web Vitals Monitoring**: Core Web Vitals are tracked and sent to Google Analytics
3. **Font Optimization**: Fonts are loaded with `font-display: swap`
4. **Resource Preloading**: Critical resources are preloaded

### Lazy Loading Images

To enable lazy loading for an image, use:

```html
<!-- Using data-src attribute -->
<img data-src="image.png" alt="Description">

<!-- Or use native lazy loading -->
<img src="image.png" loading="lazy" alt="Description">
```

### Monitor Performance

Performance metrics are automatically sent to Google Tag Manager:
- LCP (Largest Contentful Paint)
- INP (Interaction to Next Paint)
- CLS (Cumulative Layout Shift)

---

## Build Scripts

### Development
```bash
npm install
npm run dev
```

Starts SASS watcher and live-server for development.

### Production Build
```bash
npm run build
```

Compiles SCSS, minifies CSS, and minifies JavaScript.

### Individual Commands
```bash
npm run sass          # Compile SCSS to CSS
npm run postcss       # Minify CSS
npm run minify-js     # Minify JavaScript files
npm run watch         # Watch SCSS changes
```

---

## Environment Variables (Future Enhancement)

For production deployment, consider using environment variables:

```bash
# .env file (don't commit to version control)
GTM_ID=GTM-XXXXXXX
FB_PIXEL_ID=1234567890
WHATSAPP_PHONE=+905551234567
```

Load them in a config script before other analytics scripts.

---

## Testing Checklist

- [ ] GTM container is firing page view events
- [ ] Facebook Pixel is recording page views
- [ ] WhatsApp widget appears and links work
- [ ] Cookie banner displays on first visit
- [ ] Forms submit successfully
- [ ] Contact form shows success message
- [ ] Complaint form filters work
- [ ] Privacy and KVKK pages display correctly
- [ ] Breadcrumb schema is valid
- [ ] Organization schema validates
- [ ] Performance metrics improve over time

---

## Support

For issues or questions:
- Email: info@gazioglu.com
- Phone: +90 (212) 555-0123
- Contact form: /contact.html

---

## Quick Start Example

Here's a complete example with all configurations:

```html
<!DOCTYPE html>
<html lang="tr" 
      data-gtm-id="GTM-ABC123"
      data-fb-pixel-id="9876543210"
      data-whatsapp-phone="+905551234567"
      data-whatsapp-message="Merhaba! Nasıl yardımcı olabilirim?"
      data-whatsapp-position="bottom-right"
      data-whatsapp-enabled="true">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page Title</title>
  <link rel="stylesheet" href="css/style.min.css">
</head>
<body>
  <!-- Content -->
  
  <script src="js/main.js"></script>
  <script src="js/analytics.js" defer></script>
  <script src="js/whatsapp.js" defer></script>
  <script src="js/cookie-banner.js" defer></script>
  <script src="js/forms.js" defer></script>
  <script src="js/performance.js" defer></script>
</body>
</html>
```

This example configures everything without code changes!

---

*Last Updated: December 2024*
