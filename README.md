# Gazioğlu Elektrik - Premium Electrical Supplies Platform

A modern, responsive, and SEO-optimized static e-commerce platform for Gazioğlu Elektrik. Built with semantic HTML, Bootstrap 5, and vanilla JavaScript featuring comprehensive marketing pages, analytics integration, and compliance layers.

## ✨ New Features (Marketing & Compliance Layer)

- **Dual-Form System**: General inquiries + complaint/return forms with validation
- **Google Tag Manager Integration**: Configurable via `data-gtm-id`
- **Facebook Pixel Tracking**: Configurable via `data-fb-pixel-id`
- **WhatsApp Widget**: Floating button with customizable message
- **KVKK/Cookie Consent Banner**: localStorage-based consent recording
- **SEO Optimization**: JSON-LD schemas, meta tags, sitemap, robots.txt
- **Privacy & Compliance Pages**: Privacy Policy and KVKK pages included
- **Performance Optimization**: Lazy loading, JS/CSS minification, Web Vitals monitoring

For detailed documentation on new features, see:
- `CONFIGURATION.md` - Setup guide
- `MARKETING.md` - Feature overview
- `IMPLEMENTATION_SUMMARY.md` - Full implementation details

## Project Structure

```
.
├── index.html              # Homepage (SEO optimized)
├── about.html              # About company page (new content)
├── contact.html            # Contact/inquiry + complaint forms
├── bank.html               # Bank accounts and payment info
├── privacy.html            # Privacy Policy page
├── kvkk.html               # KVKK Compliance page
├── collection.html         # Product listing page
├── product.html            # Product detail page
├── sitemap.xml             # SEO sitemap
├── robots.txt              # SEO robot directives
├── css/
│   ├── style.scss          # Main SCSS styles (navy/orange palette)
│   ├── style.css           # Compiled CSS
│   └── style.min.css       # Minified CSS
├── js/
│   ├── main.js             # Navigation, mega menu, mobile menu
│   ├── forms.js            # Form handling and validation
│   ├── analytics.js        # GTM & Facebook Pixel
│   ├── whatsapp.js         # WhatsApp widget
│   ├── cookie-banner.js    # KVKK consent banner
│   ├── performance.js      # Performance optimization
│   └── *.min.js            # Minified versions (auto-generated)
├── partials/
│   ├── header.html         # Header with logo, search, mega menu
│   └── footer.html         # Footer with contact info, newsletter, socials
├── lib/                    # Libraries and third-party assets
├── CONFIGURATION.md        # Configuration guide
├── MARKETING.md            # Feature documentation
├── IMPLEMENTATION_SUMMARY.md # Implementation details
├── package.json            # npm dependencies and scripts
└── postcss.config.js       # PostCSS configuration
```

## Features

### Design System
- **Brand Colors**: Navy (#001F3F) and Orange (#FF6600) CSS variables
- **Responsive Grid**: Works from 360px to desktop (4K)
- **Typography**: Segoe UI with 5 heading levels
- **Spacing**: Consistent 16px base unit system
- **Components**: Buttons, badges, cards, breadcrumbs, hero sections

### Header/Navigation
- Sticky header with logo and search bar
- Top bar with contact info and quick links
- Responsive mega menu (hover/focus on desktop, click on mobile)
- Keyboard navigation (Arrow keys, Tab, Escape)
- Off-canvas mobile menu on viewport < 992px
- Accessibility: Focus indicators, ARIA labels, semantic HTML

### Footer
- Contact information and business hours
- Bank account details with copy-to-clipboard
- Newsletter subscription form
- Social media links
- Footer links section

### Responsive Design
- Mobile-first approach
- Breakpoints: 576px, 768px, 992px, 1200px, 1400px
- Touch-friendly (minimum 40px tap targets)
- Container padding/spacing adjustments per breakpoint

### Accessibility
- WCAG 2.1 AA compliance target
- Semantic HTML5
- ARIA labels and roles
- Focus management and keyboard navigation
- Skip-to-content link
- Color contrast ratios (4.5:1 for text)

## Quick Configuration

### Google Tag Manager
```html
<html data-gtm-id="GTM-XXXXXXX">
```

### Facebook Pixel
```html
<html data-fb-pixel-id="1234567890">
```

### WhatsApp Widget
```html
<html data-whatsapp-phone="+905551234567"
      data-whatsapp-message="Your message here">
```

### Contact Forms
Update Formspree form IDs in `contact.html`:
1. Get form IDs from [Formspree.io](https://formspree.io)
2. Replace `YOUR_FORM_ID` and `YOUR_COMPLAINT_FORM_ID`

**For detailed configuration, see `CONFIGURATION.md`**

## Installation

```bash
npm install
```

## Development

Watch and compile SCSS:
```bash
npm run watch
```

Or for a dev server with live reload:
```bash
npm run dev
```

## Building

Full production build (CSS + JS minification):
```bash
npm run build
```

This will:
1. Compile `css/style.scss` → `css/style.css` using Sass
2. Process with PostCSS (autoprefixer + cssnano) → `css/style.min.css`
3. Minify JavaScript files (6 new files) using UglifyJS

Individual commands:
```bash
npm run sass       # Just compile SCSS
npm run postcss    # Just minify CSS
npm run minify-js  # Just minify JavaScript
npm run prod-build # Production build with checklist
```

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Navy | #001F3F | Primary, headers, text |
| Navy Light | #003366 | Hover states, accents |
| Navy Lighter | #004080 | Focus/active states |
| Orange | #FF6600 | CTA, accents, brand |
| Orange Dark | #E85A00 | Hover state for orange |
| White | #FFFFFF | Backgrounds, text |
| Gray 50-900 | Various | Neutral palette |

## Responsive Breakpoints

| Size | Viewport | Use |
|------|----------|-----|
| Mobile | < 576px | Extra small phones |
| Tablet | 576-991px | Tablets and large phones |
| Desktop | 992-1199px | Laptops |
| Large | 1200-1399px | Larger screens |
| XL | 1400px+ | Ultra-wide displays |

## Component Examples

### Button
```html
<button class="btn btn-primary">Primary</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-outline">Outline</button>
<button class="btn btn-ghost">Ghost</button>
<button class="btn btn-sm">Small</button>
<button class="btn btn-lg">Large</button>
```

### Badge
```html
<span class="badge badge-primary">Primary</span>
<span class="badge badge-success">Success</span>
<span class="badge badge-warning">Warning</span>
<span class="badge badge-danger">Danger</span>
```

### Card
```html
<article class="card">
  <div class="card-image">Image here</div>
  <div class="card-body">
    <h3 class="card-title">Title</h3>
    <p class="card-text">Description</p>
  </div>
  <div class="card-footer">Footer content</div>
</article>
```

### Grid
```html
<div class="grid grid-4">
  <!-- 4 columns on desktop, 2 on tablet, 1 on mobile -->
</div>
```

## JavaScript Features

### Automatic Header/Footer Loading
The HTML pages use a template loading system:
- Header loads from `partials/header.html`
- Footer loads from `partials/footer.html`
- JavaScript handles the integration automatically

### Mega Menu Behavior
- **Desktop**: Hover/focus to expand, escape to close
- **Mobile**: Click to toggle, includes all categories
- **Keyboard**: Arrow keys to navigate, Tab through items
- **Mobile menu**: Full-screen overlay menu on < 992px

### Mobile Menu
- Hamburger trigger on mobile
- Off-canvas drawer
- Overlay backdrop with click-to-close
- Prevents body scroll when open

## Performance

- Minified CSS: ~22KB (compressed further by gzip)
- No CSS-in-JS or heavy frameworks
- Semantic HTML reduces DOM size
- CSS variables for easy theme switching
- BEM-like naming for maintainability

## Testing Responsive Design

### Mobile
- Test at 360px width (minimum target)
- Test at 375px (iPhone SE)
- Test at 414px (iPhone 12)
- Test at 768px (tablet)

### Landscape
- Test orientation changes
- Verify menu positioning

### Touch
- Test mega menu with touch
- Test form inputs on mobile
- Verify tap target sizes (40px minimum)

## Accessibility Checklist

- [x] Semantic HTML5 elements
- [x] Color not sole means of information
- [x] Keyboard navigation
- [x] Focus indicators
- [x] ARIA labels where needed
- [x] Alt text for images
- [x] Form labels
- [x] Sufficient color contrast

## Dependencies

### Dev Dependencies
- **sass**: SCSS compilation
- **postcss-cli**: CSS post-processing
- **autoprefixer**: Vendor prefix addition
- **cssnano**: CSS minification
- **bootstrap**: CSS framework (optional)

### Runtime Dependencies
- **lucide**: Icon library

## License

Apache 2.0

## Company

Gazioğlu Elektrik - Electrical Materials Supplier
- Address: Gazioğlu Mah. Elektrik Cad. No: 123, 34320 Küçükçekmece, İstanbul
- Phone: +90 (212) 555-0123
- Email: info@gazioglu.com
