# Marketing & Compliance Pages - Implementation Guide

## Overview

This document describes the implementation of marketing pages, compliance layers, and auxiliary features added to the Gazioğlu Elektrik website.

## Implemented Features

### 1. Marketing Pages

#### About Page (`about.html`)
- Company overview and history
- Mission, Vision, and Values sections
- Team member profiles
- Statistics (years of experience, customers, products, 24/7 support)
- Reasons to choose us
- SEO optimized with JSON-LD schema

#### Contact Page (`contact.html`)
- Dual form setup:
  - **General Contact Form**: For inquiries and questions
  - **Complaint/Return Form**: For defective products, wrong items, damage, and returns
- Form validation (required fields, email, phone)
- Success/error messaging
- Contact information section (address, phone, email, business hours)
- FAQ section
- SEO optimized with JSON-LD contact schema

#### Bank/Payment Page (`bank.html`)
- Three bank accounts with IBAN details
- Swift/BIC codes for international transfers
- Copy-to-clipboard functionality
- Payment options list (transfer, credit card, cheque, COD, B2B)
- Payment instructions
- SEO optimized

### 2. Analytics & Tracking

#### Google Tag Manager (GTM)
- Configurable via `data-gtm-id` HTML attribute
- Automatic page view tracking
- Form submission tracking
- Product view tracking
- Event: `page_view`, `form_submit`, `view_item`
- **Setup**: See CONFIGURATION.md for details

#### Facebook Pixel
- Configurable via `data-fb-pixel-id` HTML attribute
- Automatic page view tracking
- Lead event tracking (forms)
- Content view event tracking (products)
- **Setup**: See CONFIGURATION.md for details

### 3. WhatsApp Widget

- Floating button (bottom-right by default)
- Configurable phone number and message
- Click to open WhatsApp Web/App
- Configurable position and enabled/disabled state
- Mobile-friendly
- No conflicts with other page elements
- **Configuration**: 
  ```html
  data-whatsapp-phone="+905551234567"
  data-whatsapp-message="Your message here"
  data-whatsapp-position="bottom-right"
  data-whatsapp-enabled="true"
  ```

### 4. KVKK/Cookie Consent Banner

- Displays on first visit
- Records consent in localStorage
- Links to Privacy Policy and KVKK pages
- Styled with brand colors (navy and orange)
- Accepts/rejects cookies
- Updates GTM consent mode when accepted
- **Data Storage**: `localStorage.gazioglu_cookie_consent`

### 5. SEO Optimization

#### Meta Tags Added
- Unique `<title>` tags per page
- Unique `<meta name="description">` 
- Keywords meta tag
- Open Graph tags (og:title, og:description, og:url, og:type, og:image)
- Twitter Card tags (twitter:card, twitter:title, twitter:description, twitter:image)
- Canonical URLs
- Author meta (for home page)

#### JSON-LD Schemas
- **Organization Schema**: Company information, contact details, location
- **BreadcrumbList Schema**: Navigation breadcrumbs for structured navigation
- **CollectionPage Schema**: Product listing page
- **ContactPoint Schema**: Contact information on contact page
- **Payment Methods Schema**: Payment information on bank page

#### Additional SEO Files
- `sitemap.xml`: Automatically discovered by search engines
- `robots.txt`: Crawl directives and sitemap location

### 6. Legal & Compliance Pages

#### Privacy Policy (`privacy.html`)
- Data collection and usage explanation
- Cookie usage information
- Data protection measures
- Data sharing information
- User rights under KVKK
- Contact information

#### KVKK Aydınlatma Metni (`kvkk.html`)
- Turkish legal compliance
- Data controller information
- Personal data categories table
- Processing purposes
- Data retention periods
- Data recipients
- User rights
- Data security measures

### 7. Forms & Validation

#### Form Features
- Client-side validation
- Real-time field validation
- Email format checking
- Phone number format checking
- Required field enforcement
- Status messages (loading, success, error)
- Form reset on success
- Accessible form design

#### Form Integration Points
- **Formspree**: Recommended for form submission
- **Netlify Forms**: Alternative if using Netlify hosting
- **Custom backend**: Can be configured via form action URL

### 8. Performance Optimization

#### Lazy Loading
- Images with `data-src` attribute lazy-loaded
- Native `loading="lazy"` attribute support
- Intersection Observer API for efficient loading
- 50px margin before viewport for preloading

#### Web Vitals Monitoring
- Largest Contentful Paint (LCP) tracking
- Interaction to Next Paint (INP) tracking
- Cumulative Layout Shift (CLS) tracking
- Automatic reporting to GTM

#### Build Optimization
- CSS minification via PostCSS
- JavaScript minification via UglifyJS
- Source map generation disabled for production
- Autoprefixer for browser compatibility

---

## File Structure

```
/home/engine/project/
├── index.html                 # Homepage with JSON-LD schema
├── about.html                 # About page
├── contact.html               # Contact and forms
├── bank.html                  # Payment information
├── privacy.html               # Privacy policy
├── kvkk.html                  # KVKK compliance
├── sitemap.xml               # XML sitemap
├── robots.txt                # Robot directives
├── CONFIGURATION.md          # Configuration guide
├── MARKETING.md              # This file
├── package.json              # Updated with JS minification
├── css/
│   ├── style.scss            # SCSS source
│   ├── style.css             # Compiled CSS
│   └── style.min.css         # Minified CSS
├── js/
│   ├── main.js               # Core JS
│   ├── forms.js              # Form handling
│   ├── analytics.js          # GTM and Pixel
│   ├── whatsapp.js           # WhatsApp widget
│   ├── cookie-banner.js      # Cookie consent
│   ├── performance.js        # Performance optimization
│   └── *.min.js              # Minified versions (generated)
└── partials/
    ├── header.html           # Header partial
    └── footer.html           # Footer partial
```

---

## Configuration Quick Start

### For Production Deployment:

1. **Update GTM ID**:
   ```html
   <html data-gtm-id="GTM-XXXXXXX">
   ```

2. **Update FB Pixel ID**:
   ```html
   <html data-fb-pixel-id="1234567890">
   ```

3. **Configure WhatsApp**:
   ```html
   <html data-whatsapp-phone="+905551234567" 
         data-whatsapp-message="Your message here">
   ```

4. **Setup Contact Forms**:
   - Update form action URLs in contact.html with Formspree IDs

5. **Update URLs in Privacy/KVKK**:
   - Replace example URLs with your actual domain

6. **Build for Production**:
   ```bash
   npm install
   npm run prod-build
   ```

---

## Script Dependencies

Each page loads the following scripts (loaded with `defer` attribute for performance):

```html
<!-- Core functionality -->
<script src="js/main.js"></script>

<!-- Optional features (loaded with defer) -->
<script src="js/analytics.js" defer></script>
<script src="js/whatsapp.js" defer></script>
<script src="js/cookie-banner.js" defer></script>
<script src="js/forms.js" defer></script>
<script src="js/performance.js" defer></script>
```

The `defer` attribute ensures:
- Scripts are downloaded in parallel with page rendering
- Scripts execute in order after DOM is ready
- Better page load performance

---

## Analytics Events

### Events Tracked

| Event | Properties | Triggered By |
|-------|-----------|--------------|
| `page_view` | page_path, page_title, page_location | Automatic on each page |
| `form_submit` | form_name | Contact or complaint form submission |
| `view_item` | item_id, item_name, item_category, price | Product view |
| `Lead` (Pixel) | form_type | Form submission |
| `ViewContent` (Pixel) | content_id, content_name, content_type | Product view |

### Event Functions

Track custom events with:
```javascript
// Track form submission
window.trackFormSubmission('contact');

// Track product view
window.trackProductView({
  id: 'product-123',
  name: 'Elektrik Kablosu',
  category: 'Kablolar',
  price: 99.99
});
```

---

## Accessibility Features

- Semantic HTML structure
- ARIA labels where appropriate
- Keyboard navigation support
- Form validation with clear error messages
- Skip to main content link
- Proper heading hierarchy
- Image alt text

---

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- IE11 support via Babel transpilation
- Mobile browsers (iOS Safari, Chrome Mobile)
- Graceful degradation for older browsers

---

## Performance Metrics

### Target Lighthouse Scores
- Performance: > 90
- SEO: > 90
- Best Practices: > 90
- Accessibility: > 90

### Key Metrics
- First Contentful Paint (FCP): < 1.8s
- Largest Contentful Paint (LCP): < 2.5s
- Cumulative Layout Shift (CLS): < 0.1
- Time to Interactive (TTI): < 3.5s

---

## Troubleshooting

### GTM/Pixel Not Working
- Check that `data-gtm-id` and `data-fb-pixel-id` are set correctly
- Verify IDs in GTM/Meta dashboards
- Check browser console for errors

### Forms Not Submitting
- Verify Formspree form action URLs are correct
- Check that form fields have correct `name` attributes
- Look for validation errors in browser console

### WhatsApp Widget Not Showing
- Verify `data-whatsapp-enabled="true"` is set
- Check phone number format (include country code)
- Ensure js/whatsapp.js is loaded

### Cookie Banner Not Showing
- Clear browser localStorage
- Disable browser cache
- Check that js/cookie-banner.js is loaded

---

## Best Practices

1. **Test All Forms**: Fill out both contact and complaint forms before going live
2. **Verify Analytics**: Check GTM and Pixel dashboards for event tracking
3. **SEO Validation**: Use Google Rich Results Test for schema validation
4. **Performance**: Run Lighthouse audits regularly
5. **Mobile Testing**: Test all pages on mobile devices
6. **Accessibility**: Run axe accessibility audits

---

## Maintenance

### Regular Tasks
- Update privacy policy annually
- Review KVKK compliance
- Monitor form submissions
- Check analytics data
- Update sitemap if adding new pages
- Test links and functionality monthly

### Security
- Keep dependencies updated: `npm update`
- Review form submissions for spam
- Monitor for SSL certificate expiration
- Backup website regularly

---

## Support & Questions

For detailed configuration instructions, see:
- `CONFIGURATION.md` - Detailed setup guide
- `contact.html` - Use the contact form

---

*Document Version: 1.0*
*Last Updated: December 2024*
*Gazioğlu Elektrik Marketing & Compliance Pages*
