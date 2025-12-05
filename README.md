# Aydınlatma Kapımda - Shopify Storefront

Modern, responsive product detail page (PDP) with Shopify Storefront API integration, featuring dynamic cart management, image galleries, and product recommendations.

## Features

### Product Detail Page (PDP)
- **Dynamic Product Loading**: Fetches product data via Shopify Storefront API using handle query parameter
- **Media Gallery**: Swiper.js-powered gallery with thumbnails and main slider
- **Image Zoom**: FancyBox integration for lightbox and zoom functionality
- **Variant Selection**: Interactive variant selector with availability checking
- **Stock Indicators**: Real-time stock status badges (in stock, low stock, out of stock)
- **Quantity Selector**: Increment/decrement controls for quantity selection
- **Price Display**: Shows current price and compare-at price when available

### Tabbed Content Sections
- **Açıklama (Description)**: Product description from metafields or default description
- **Özellikler (Specifications)**: Dynamic specifications table from metafields
- **Taksit (Installment)**: Payment installment information
- **Yorumlar (Reviews)**: Customer reviews section
- **İade (Return Policy)**: Return policy information

### Shopping Cart
- **Shopify Cart API Integration**: Full CRUD operations using Storefront API
- **Off-canvas Mini Cart**: Bootstrap offcanvas sidebar with cart items
- **Real-time Updates**: Instant UI updates synced with localStorage
- **Line Item Management**: Add, update quantity, and remove items
- **Price Summary**: Dynamic subtotal calculation
- **Checkout Integration**: Direct link to Shopify-hosted checkout

### Product Recommendations
- **Related Products**: "Benzer Ürünler" carousel powered by Shopify recommendations API
- **Swiper Carousel**: Responsive carousel for browsing similar products

### UX Enhancements
- **Toast Notifications**: Success/error messages for user actions
- **Loading States**: Loading overlay and button spinners
- **Error Handling**: Graceful error states with user-friendly messages
- **WhatsApp CTA**: Sticky WhatsApp order button with product details

## Tech Stack

- **JavaScript (ES6+)**: Modular architecture with ES modules
- **Bootstrap 5.3.2**: UI components and responsive grid
- **Swiper.js 11**: Touch-enabled carousels and galleries
- **FancyBox 5.0**: Image lightbox and zoom
- **Shopify Storefront API**: Product and cart data
- **localStorage**: Client-side cart state caching

## File Structure

```
/
├── product.html          # Main product detail page
├── css/
│   └── styles.css        # Custom styles
├── js/
│   ├── app.js           # Main application entry point
│   ├── config.js        # Shopify configuration and GraphQL queries
│   ├── api.js           # Shopify Storefront API wrapper
│   ├── cart.js          # Cart manager with localStorage sync
│   ├── product.js       # Product page logic and rendering
│   └── ui.js            # UI utilities (toasts, loading states)
└── templates/           # (Optional) Template partials
```

## Setup

### 1. Configure Shopify Credentials

Edit `js/config.js` and replace placeholder values:

```javascript
export const SHOPIFY_CONFIG = {
    storeDomain: 'your-store.myshopify.com',
    storefrontAccessToken: 'your-storefront-access-token',
    apiVersion: '2024-01',
    whatsappNumber: '905XXXXXXXXX',
};
```

### 2. Shopify Storefront API Access

1. Go to your Shopify Admin → Apps → Develop apps
2. Create a new app or use existing
3. Enable Storefront API access
4. Grant these permissions:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory`
   - `unauthenticated_write_checkouts`
5. Copy the Storefront Access Token to `config.js`

### 3. Metafields (Optional)

For custom content in tabs, create these metafields in Shopify:

- `custom.description` - Rich text for product description
- `custom.taksit` - HTML for installment information
- `custom.reviews` - HTML for reviews section
- `custom.return_policy` - Return policy text
- `custom.specifications` - JSON array or object for specs table

Example specifications format:
```json
[
  ["Güç", "10W"],
  ["Renk", "Beyaz"],
  ["Boyut", "30cm x 15cm"]
]
```

## Usage

### Product Page URL

```
product.html?handle=product-handle
```

Example:
```
product.html?handle=led-ceiling-light
```

### Adding to Cart

1. Select product variant (if applicable)
2. Choose quantity
3. Click "Sepete Ekle"
4. Mini cart opens automatically
5. Adjust quantities or remove items in mini cart
6. Click "Siparişi Tamamla" to proceed to Shopify checkout

### WhatsApp Integration

The sticky WhatsApp CTA sends a pre-filled message:
```
Merhaba, {product-title} hakkında bilgi almak istiyorum: {page-url}
```

## API Architecture

### Storefront API Client (`api.js`)
- `ShopifyStorefrontAPI` class wraps all GraphQL operations
- Handles authentication and error responses
- Methods:
  - `getProductByHandle(handle)` - Fetch product details
  - `getProductRecommendations(productId)` - Get related products
  - `createCart(lines)` - Create new cart
  - `addLines(cartId, lines)` - Add items to cart
  - `updateLines(cartId, lines)` - Update line item quantities
  - `removeLines(cartId, lineIds)` - Remove items from cart

### Cart Manager (`cart.js`)
- `CartManager` class handles all cart operations
- localStorage sync for offline-first UX
- Automatic cart restoration on page load
- Real-time UI updates
- Event delegation for cart interactions

### Product Page (`product.js`)
- `ProductPage` class manages PDP rendering and interactions
- Dynamic variant selection
- Gallery initialization (Swiper + FancyBox)
- Tab content from metafields
- Recommendations carousel
- WhatsApp CTA setup

## Customization

### Styling

Edit `css/styles.css` to customize:
- Colors (CSS variables in `:root`)
- Component styles
- Responsive breakpoints

### Turkish Translations

All UI text is in Turkish. To change labels, edit:
- HTML in `product.html`
- String literals in `js/*.js` files

### Payment Options

To add installment calculator or other payment integrations:
1. Edit the `#tabTaksit` content in `product.js`
2. Add custom JavaScript for calculations
3. Update metafield values in Shopify admin

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ required (no IE11 support)
- Mobile-responsive (iOS Safari, Chrome Android)

## Development

### Local Development

Serve files with any static server:

```bash
# Python
python3 -m http.server 8000

# Node.js (http-server)
npx http-server -p 8000

# PHP
php -S localhost:8000
```

Visit: `http://localhost:8000/product.html?handle=your-product-handle`

### Debugging

Open browser console to see:
- API requests/responses
- Cart state changes
- Error messages
- Product data structure

## Deployment

### Static Hosting

Deploy to:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Any CDN or static host

### Shopify Theme Integration

To integrate into a Shopify theme:

1. Copy JavaScript files to `assets/`
2. Copy CSS to `assets/`
3. Create a `product.liquid` template
4. Include scripts: `{{ 'app.js' | asset_url | script_tag }}`
5. Use Liquid variables instead of query params

## Troubleshooting

### "Lütfen Shopify mağaza bilgilerini güncelleyin"
- Update `storeDomain` and `storefrontAccessToken` in `config.js`

### Products Not Loading
- Verify Storefront API permissions
- Check product handle is correct
- Ensure product is published to "Online Store" sales channel

### Cart Not Syncing
- Check browser localStorage is enabled
- Verify Storefront API write permissions
- Check console for API errors

### Images Not Showing
- Ensure product has media attached in Shopify
- Check Shopify CDN URLs are accessible
- Verify media types are images (not videos)

## License

Apache-2.0

## Support

For issues or questions about this implementation, refer to:
- [Shopify Storefront API Documentation](https://shopify.dev/docs/api/storefront)
- [Swiper.js Documentation](https://swiperjs.com/)
- [FancyBox Documentation](https://fancyapps.com/fancybox/)
- [Bootstrap Documentation](https://getbootstrap.com/)
