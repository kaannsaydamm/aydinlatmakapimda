# Aydınlat Kapımda - Premium Lighting E-commerce Platform

A modern, accessible, and responsive e-commerce platform for premium lighting solutions built with semantic HTML, Tailwind CSS, and vanilla JavaScript.

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (optional, for development)

### Setup Instructions

1. **Clone or download the repository**
   ```bash
   git clone <repository-url>
   cd aydinlatmakapimda
   ```

2. **Open the application locally**
   - **Option 1: Direct file opening**
     ```bash
     open index.html
     ```
   - **Option 2: Using a local server (recommended)**
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Node.js (if you have http-server installed)
     npx http-server
     
     # Using Live Server in VS Code
     # Install the Live Server extension and right-click index.html -> "Open with Live Server"
     ```

3. **Access the application**
   - Open your browser and navigate to `http://localhost:8000` (or the appropriate port)
   - If opening directly, the file will open in your default browser

## 📁 Project Structure

```
aydinlatmakapimda/
├── index.html              # Main homepage
├── partials/               # Reusable HTML components
│   ├── header.html         # Header with navigation
│   ├── footer.html         # Footer with links and info
│   ├── navigation.html     # Standalone navigation component
│   └── hero.html           # Hero section variants
├── styles/                 # CSS and styling
│   └── theme.css           # Custom theme and brand tokens
├── js/                     # JavaScript modules
│   └── app.js              # Main application logic
├── README.md               # This file
└── LICENSE                 # Apache-2.0 License
```

## 🎨 Design System

### Brand Colors
- **Primary Blue**: `#2563eb` (Tailwind's blue-600)
- **Primary Dark**: `#1d4ed8`
- **Primary Light**: `#3b82f6`
- **Secondary Gray**: `#64748b`
- **Accent Amber**: `#f59e0b`

### Typography
- **Font Family**: Inter (web font) with system fallbacks
- **Font Scale**: Responsive typography using CSS custom properties
- **Headings**: Bold weights with proper hierarchy
- **Body Text**: Optimized line height and readability

### Spacing & Layout
- **Container**: Max-width with responsive padding
- **Grid System**: Tailwind's responsive grid utilities
- **Breakpoints**: 
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

## ♿ Accessibility Features

### WCAG 2.1 AA Compliance
- **Semantic HTML**: Proper use of HTML5 semantic elements
- **ARIA Labels**: Comprehensive ARIA attributes for screen readers
- **Keyboard Navigation**: Full keyboard accessibility with focus management
- **Skip Links**: "Skip to main content" link for keyboard users
- **Color Contrast**: WCAG AA compliant color combinations
- **Focus States**: Visible focus indicators for all interactive elements
- **Screen Reader Support**: Live regions for dynamic content announcements

### Accessibility Checklist
- [x] Semantic HTML structure
- [x] Alt text for images (placeholder implementation)
- [x] ARIA landmarks and labels
- [x] Keyboard navigation support
- [x] Focus management in modals/menus
- [x] Color contrast compliance
- [x] Responsive text scaling
- [x] Screen reader announcements
- [x] Reduced motion support
- [x] High contrast mode support

## 🛠️ Technology Stack

### Core Technologies
- **HTML5**: Semantic markup with accessibility best practices
- **Tailwind CSS**: Utility-first CSS framework via CDN
- **Vanilla JavaScript**: ES6+ modules for interactivity
- **CSS Custom Properties**: Design tokens and theme variables

### Key Features
- **Mobile-First Design**: Responsive layout that works on all devices
- **Component Architecture**: Reusable partials for maintainability
- **Progressive Enhancement**: Works without JavaScript
- **Performance Optimized**: Minimal dependencies, fast loading

## 📱 Responsive Design

### Breakpoint Strategy
- **Mobile (320px - 767px)**: Single column, hamburger menu
- **Tablet (768px - 1023px)**: Two-column layouts, expanded navigation
- **Desktop (1024px+)**: Full navigation, multi-column layouts

### Mobile Considerations
- Touch-friendly button sizes (minimum 44px)
- Optimized form inputs for mobile
- Swipe gestures for mobile menu
- Responsive typography scaling

## 🧩 Components

### Header Component (`partials/header.html`)
- Logo and branding
- Responsive navigation menu
- Search, account, and cart buttons
- Mobile menu toggle
- Accessibility features (ARIA labels, keyboard navigation)

### Footer Component (`partials/footer.html`)
- Company information
- Quick links and customer service
- Newsletter subscription
- Social media links
- Contact information
- Payment methods display

### Hero Section (`partials/hero.html`)
- Multiple hero variants (default, product-focused, minimal)
- Call-to-action buttons
- Trust indicators
- Responsive content layout
- Decorative elements and animations

### Navigation Component (`partials/navigation.html`)
- Dropdown menus with hover states
- Mobile-responsive navigation
- Search functionality
- User account actions
- Shopping cart with item counter

## 🎯 JavaScript Features

### Core Functionality (`js/app.js`)
- Mobile menu toggle with focus trapping
- Shopping cart management
- Search modal functionality
- Newsletter form handling
- Scroll-based navigation updates
- Keyboard navigation enhancements
- Touch gesture support
- Intersection observer for animations

### State Management
- Centralized application state
- DOM element caching
- Event delegation for performance
- Modular function organization

## 🔧 Customization Guide

### Extending the Theme

1. **Add New Colors**
   ```css
   :root {
     --brand-new-color: #your-color;
   }
   ```

2. **Modify Typography**
   ```css
   :root {
     --font-family-primary: 'YourFont', sans-serif;
   }
   ```

3. **Update Spacing**
   ```css
   :root {
     --space-new: 2.5rem;
   }
   ```

### Adding New Pages

1. **Create new HTML file** in the root directory
2. **Include partials** using your preferred method:
   - Server-side includes
   - Build tools (Webpack, Vite, etc.)
   - Manual copy-paste for static sites
3. **Update navigation** links in header/navigation partials

### Adding New Components

1. **Create HTML structure** in `partials/` directory
2. **Add styles** to `styles/theme.css` or use Tailwind classes
3. **Add JavaScript** functionality to `js/app.js` if needed
4. **Include component** in your pages

## 🧪 Testing & Validation

### HTML Validation
```bash
# Use W3C Markup Validation Service
# https://validator.w3.org/
```

### CSS Validation
```bash
# Use W3C CSS Validation Service
# https://jigsaw.w3.org/css-validator/
```

### Accessibility Testing
- **Manual Testing**: Keyboard navigation, screen reader testing
- **Automated Tools**: 
  - axe DevTools extension
  - WAVE Web Accessibility Evaluation Tool
  - Lighthouse accessibility audit

### Browser Testing
- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **Mobile Browsers**: iOS Safari, Chrome Mobile
- **Responsive Testing**: DevTools device emulation

## 🚀 Deployment

### Static Hosting Options
- **GitHub Pages**: Free hosting for static sites
- **Netlify**: Continuous deployment, form handling
- **Vercel**: Next.js optimized, but works with static sites
- **Firebase Hosting**: Google's static hosting solution
- **AWS S3 + CloudFront**: Scalable static hosting

### Deployment Steps
1. **Build optimization** (if using build tools)
2. **Asset optimization** (image compression, minification)
3. **Upload files** to hosting provider
4. **Configure domain** and SSL
5. **Test deployment** thoroughly

## 📈 Performance Optimization

### Current Optimizations
- **Minimal Dependencies**: Only essential external resources
- **Efficient CSS**: Utility-first approach reduces CSS size
- **Optimized Images**: Placeholder images with proper dimensions
- **Lazy Loading**: Ready for implementation with Intersection Observer

### Future Improvements
- **Image Optimization**: WebP format, responsive images
- **Code Splitting**: Separate CSS and JS bundles
- **Caching Strategy**: Service Worker implementation
- **CDN Usage**: Content delivery network for assets

## 🤝 Contributing

### Development Guidelines
1. **Follow existing code style** and conventions
2. **Maintain accessibility standards** in all changes
3. **Test on multiple devices** and browsers
4. **Write semantic HTML** and maintain component structure
5. **Update documentation** for new features

### Git Workflow
1. **Create feature branch** from main
2. **Make changes** following the project conventions
3. **Test thoroughly** including accessibility
4. **Commit with descriptive messages**
5. **Create pull request** for review

## 📝 License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Common Issues

**Q: Images not loading locally**
A: Use a local web server instead of opening files directly due to CORS restrictions.

**Q: Mobile menu not working**
A: Check that JavaScript is enabled and the app.js file is loading correctly.

**Q: Styles not applying**
A: Ensure Tailwind CSS CDN is accessible and theme.css file path is correct.

### Getting Help
- Check browser console for JavaScript errors
- Validate HTML and CSS using W3C validators
- Test with different browsers and devices
- Review accessibility with automated tools

## 🔮 Future Roadmap

### Phase 2 Features
- [ ] Product filtering and search functionality
- [ ] Shopping cart with local storage
- [ ] User account system
- [ ] Product detail pages with image galleries
- [ ] Checkout process
- [ ] Admin panel for product management

### Phase 3 Enhancements
- [ ] Progressive Web App (PWA) features
- [ ] Advanced search with autocomplete
- [ ] Customer reviews and ratings
- [ ] Wishlist functionality
- [ ] Multi-language support
- [ ] Payment gateway integration

---

**Aydınlat Kapımda** - Illuminating homes with premium lighting solutions since 2024.