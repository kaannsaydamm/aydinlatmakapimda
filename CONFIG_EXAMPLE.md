# Configuration Guide

## Step 1: Shopify Storefront API Setup

### 1.1 Create a Custom App (if you don't have one)

1. Log in to your Shopify Admin panel
2. Go to **Settings** → **Apps and sales channels** → **Develop apps**
3. Click **Create an app**
4. Give it a name (e.g., "Headless Storefront")
5. Click **Create app**

### 1.2 Configure Storefront API Access

1. Click on **Configuration** tab
2. Under **Storefront API integration**, click **Configure**
3. Enable the following permissions:
   - ✅ `unauthenticated_read_product_listings`
   - ✅ `unauthenticated_read_product_inventory`
   - ✅ `unauthenticated_read_product_tags`
   - ✅ `unauthenticated_write_checkouts`
   - ✅ `unauthenticated_write_customers`
   - ✅ `unauthenticated_read_customer_tags`
4. Click **Save**

### 1.3 Install the App

1. Go to **API credentials** tab
2. Click **Install app**
3. Confirm the installation

### 1.4 Get Your Access Token

1. Still in **API credentials** tab
2. Under **Storefront API access token**, click **Reveal token**
3. Copy the token (it looks like: `shpat_xxxxxxxxxxxxxxxxxxxxxxxxx`)

## Step 2: Update Configuration

Open `js/config.js` and replace these values:

```javascript
export const SHOPIFY_CONFIG = {
    // Replace with your actual store domain
    storeDomain: 'your-store.myshopify.com',  // e.g., 'aydinlatmakapimda.myshopify.com'
    
    // Replace with your Storefront API access token
    storefrontAccessToken: 'shpat_xxxxxxxxxxxxxxxxxxxxxxxxx',
    
    // Keep this as is (or update if using newer API version)
    apiVersion: '2024-01',
    
    // Optional: Default product handle for testing
    fallbackProductHandle: 'example-product',
    
    // WhatsApp number for the CTA button (format: country code + number, no + or spaces)
    whatsappNumber: '905XXXXXXXXX',  // e.g., '905551234567'
    
    // WhatsApp message template
    whatsappMessageTemplate: 'Merhaba, {product} hakkında bilgi almak istiyorum: {url}',
};
```

### Example Configuration:

```javascript
export const SHOPIFY_CONFIG = {
    storeDomain: 'aydinlatma-kapimda.myshopify.com',
    storefrontAccessToken: 'shpat_abc123def456ghi789jkl012mno345',
    apiVersion: '2024-01',
    fallbackProductHandle: 'led-tavan-lambasi',
    whatsappNumber: '905551234567',
    whatsappMessageTemplate: 'Merhaba, {product} hakkında bilgi almak istiyorum: {url}',
};
```

## Step 3: Test Your Setup

1. Start a local web server (see README.md for options)
2. Visit: `http://localhost:8000/product.html?handle=YOUR-PRODUCT-HANDLE`
3. Replace `YOUR-PRODUCT-HANDLE` with an actual product handle from your store

### Finding Product Handles:

1. Go to your Shopify Admin → **Products**
2. Click on a product
3. Look at the URL: `https://admin.shopify.com/store/YOUR-STORE/products/12345678`
4. Or check the product's URL handle in the **Search engine listing** section

Example:
- Product title: "LED Ceiling Light 10W"
- Product handle: `led-ceiling-light-10w`
- Test URL: `product.html?handle=led-ceiling-light-10w`

## Step 4: Optional Metafields

To use custom content in product tabs, create these metafields in Shopify:

### 4.1 Go to Settings → Custom data → Products

### 4.2 Add these definitions:

| Namespace | Key | Type | Description |
|-----------|-----|------|-------------|
| `custom` | `description` | Rich text | Extended product description (for Açıklama tab) |
| `custom` | `taksit` | Multi-line text | Installment payment information (HTML allowed) |
| `custom` | `reviews` | Multi-line text | Customer reviews section (HTML allowed) |
| `custom` | `return_policy` | Multi-line text | Return policy information (HTML allowed) |
| `custom` | `specifications` | JSON | Product specifications as JSON array or object |

### 4.3 Example Specifications Format:

**Option 1: Array of arrays**
```json
[
  ["Güç", "10W"],
  ["Renk", "Beyaz"],
  ["Boyut", "30cm x 15cm"],
  ["Malzeme", "Alüminyum"],
  ["Işık Rengi", "Gün Işığı (4000K)"]
]
```

**Option 2: Object**
```json
{
  "Güç": "10W",
  "Renk": "Beyaz",
  "Boyut": "30cm x 15cm",
  "Malzeme": "Alüminyum",
  "Işık Rengi": "Gün Işığı (4000K)"
}
```

## Step 5: Sales Channel Configuration

Make sure your products are published to the right sales channel:

1. Go to **Products** in Shopify Admin
2. Click on a product
3. In the **Sales channels and apps** section, ensure it's available on:
   - ✅ Online Store
   - ✅ Your custom app (if you created one)

## Troubleshooting

### Error: "Lütfen Shopify mağaza bilgilerini güncelleyin"
- You haven't updated the config values
- Check `js/config.js` and replace `YOUR_STORE` and `YOUR_STOREFRONT_ACCESS_TOKEN`

### Error: "Shopify Storefront API hatası: 401"
- Invalid or expired access token
- Go back to Step 1.4 and get a new token

### Error: "Ürün bulunamadı"
- Product handle is incorrect
- Product is not published to the sales channel
- Check product availability in Shopify Admin

### Products load but images don't show
- Product has no images attached
- Media type is not supported (videos won't show in gallery)
- Add images to your products in Shopify Admin

### Cart doesn't sync
- Check browser console for errors
- Ensure Storefront API write permissions are enabled
- Try clearing localStorage: `localStorage.clear()` in browser console

## Security Notes

- Storefront API tokens are **public** but have limited permissions
- Never expose Admin API tokens in client-side code
- Storefront tokens can only read products and create carts/checkouts
- Rate limits apply: 2 requests/second per IP

## Production Checklist

Before deploying to production:

- [ ] Update all config values in `js/config.js`
- [ ] Test with real products from your store
- [ ] Verify cart checkout flow works
- [ ] Test on mobile devices
- [ ] Add Google Analytics or tracking code (if needed)
- [ ] Configure proper domain (not localhost)
- [ ] Enable HTTPS for security
- [ ] Test WhatsApp CTA with real number
- [ ] Add proper meta tags and SEO
- [ ] Test all product variants
- [ ] Verify inventory sync works correctly
