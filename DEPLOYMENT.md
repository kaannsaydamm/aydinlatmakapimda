# Deployment Guide

## Prerequisites

- Shopify store with Storefront API access
- Storefront API access token
- Your store's myshopify.com domain

## Local Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env` file** with your Shopify credentials:
   ```
   SHOPIFY_STOREFRONT_DOMAIN=your-store.myshopify.com
   SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_token_here
   ```

4. **Generate configuration**:
   ```bash
   npm run build:config
   ```

5. **Start local server**:
   ```bash
   npx serve .
   ```
   
   Open browser at `http://localhost:3000`

## Configuration

### config.sample.json

Edit this file to customize your setup:

```json
{
  "shopifyStorefrontDomain": "example-shop.myshopify.com",
  "shopifyStorefrontAccessToken": "replace-with-access-token",
  "apiVersion": "2023-07",
  "homepageCollections": [
    {
      "handle": "featured",
      "title": "Öne Çıkan Ürünler",
      "target": "[data-featured-grid]"
    },
    {
      "handle": "firsat",
      "title": "Fırsat Ürünleri",
      "target": "[data-deal-grid]"
    }
  ],
  "defaultCollectionHandle": "tum-urunler",
  "collectionPageSize": 12,
  "maxCollectionProducts": 120,
  "searchSuggestionLimit": 5,
  "metafieldFilterNamespace": "custom"
}
```

- **homepageCollections**: Array of collections to display on homepage
  - `handle`: Shopify collection handle
  - `title`: Display title
  - `target`: CSS selector for the container element
  
- **collectionPageSize**: Products per page in collection view
- **maxCollectionProducts**: Maximum products to load for filtering
- **searchSuggestionLimit**: Maximum search suggestions to show
- **metafieldFilterNamespace**: Namespace for custom metafields

### Inline Configuration (Alternative)

Instead of config.json, you can use data attributes:

```html
<script src="js/config.js" 
  data-shopify-domain="your-store.myshopify.com"
  data-shopify-token="your_token"
  data-api-version="2023-07"
  data-page-size="12"
></script>
```

## Shopify Setup

### Required Metafields

For full functionality, create these metafields in your Shopify admin:

1. **Product Metafields** (`custom` namespace):
   - `badge` (single_line_text_field): Display badge on product cards
   - `deal_end_date` (date_time): Countdown timer end date for deals
   - `brand` (single_line_text_field): Product brand/manufacturer
   - `specs` (json or list.single_line_text_field): Product specifications

2. **Collection Setup**:
   - Create collections with handles: `featured`, `firsat`, `tum-urunler`
   - Add products to these collections

### Storefront API Access Token

1. Go to Shopify Admin → Settings → Apps and sales channels
2. Develop apps → Create an app
3. Configure Storefront API scopes:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_collection_listings`
4. Install app and copy Storefront API access token

## Production Deployment

### Static Hosting (Netlify, Vercel, GitHub Pages)

1. **Generate config**:
   ```bash
   npm run build:config
   ```

2. **Deploy files**:
   - Upload all files to your hosting provider
   - Ensure `config.json` is included (but keep `.env` secret!)

### Environment Variables in CI/CD

For automated deployments, set environment variables in your CI/CD platform:

```yaml
# Example: .github/workflows/deploy.yml
- name: Build config
  env:
    SHOPIFY_STOREFRONT_DOMAIN: ${{ secrets.SHOPIFY_DOMAIN }}
    SHOPIFY_STOREFRONT_ACCESS_TOKEN: ${{ secrets.SHOPIFY_TOKEN }}
  run: npm run build:config
```

## Caching

- API responses cached for 15 minutes in localStorage
- Cache automatically busted when:
  - Filters change on collection pages
  - 15 minutes expire
  - User manually clears browser data
  
- Clear cache programmatically:
  ```javascript
  ShopifyClient.clearCache(); // Clear all
  ShopifyClient.clearCache('collection'); // Clear collection-related only
  ```

## Troubleshooting

### Config not loading

**Problem**: Console shows "Configuration could not be loaded"

**Solutions**:
1. Run `npm run build:config` after updating `.env`
2. Check `config.json` exists in project root
3. Verify `config.json` is served by your web server
4. Use data attributes as fallback (see Inline Configuration above)

### GraphQL errors

**Problem**: "GraphQL request failed" or "Throttled"

**Solutions**:
1. Verify Storefront API token is valid
2. Check API version is supported (current: 2023-07)
3. Reduce `maxCollectionProducts` in config to avoid rate limits
4. Wait for retry logic to handle throttling (automatic with 3 retries)

### No products showing

**Problem**: Collections load but no products appear

**Solutions**:
1. Verify collection handles match Shopify collections
2. Check collections have published products
3. Open browser console to see detailed errors
4. Verify products are available for the Storefront API

### Search not working

**Problem**: Search input doesn't show suggestions

**Solutions**:
1. Ensure jQuery and jQuery UI are loaded
2. Check network tab for GraphQL errors
3. Verify search query returns products in Shopify admin
4. Check `searchSuggestionLimit` isn't set to 0

## Performance Tips

1. **Image optimization**: Use Shopify's image transformation parameters
2. **Lazy loading**: Images use `loading="lazy"` attribute
3. **Pagination**: Limit `maxCollectionProducts` to reduce initial load
4. **Cache duration**: Increase to reduce API calls (modify `FIFTEEN_MINUTES` constant)

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features required
- localStorage required for caching (graceful degradation if unavailable)
- Fetch API required (no polyfill included)

## Security Notes

- Never commit `.env` or `config.json` to version control
- Storefront API tokens are client-side visible (this is expected)
- Use Storefront API (public), not Admin API (private)
- Implement rate limiting on your hosting if needed
