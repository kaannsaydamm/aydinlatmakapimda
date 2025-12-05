# Quick Start Guide

Get your Shopify-powered product page running in 5 minutes!

## Prerequisites

- A Shopify store (free trial works)
- At least one product in your store
- Basic knowledge of HTML/JavaScript

## Step 1: Get Shopify API Credentials (5 minutes)

1. Log into your Shopify Admin
2. Go to **Settings** → **Apps and sales channels** → **Develop apps**
3. Click **Create an app** (name it "Headless Storefront")
4. Go to **Configuration** tab
5. Under **Storefront API integration**, click **Configure**
6. Enable these permissions:
   - ✅ Read products
   - ✅ Read product inventory
   - ✅ Write checkouts
7. Click **Save**, then **Install app**
8. Go to **API credentials** tab
9. Click **Reveal token** under "Storefront API access token"
10. Copy the token (starts with `shpat_...`)

## Step 2: Update Configuration (1 minute)

Open `js/config.js` in your code editor and update these two lines:

```javascript
// BEFORE:
storeDomain: 'YOUR_STORE.myshopify.com',
storefrontAccessToken: 'YOUR_STOREFRONT_ACCESS_TOKEN',

// AFTER (example):
storeDomain: 'my-lighting-store.myshopify.com',
storefrontAccessToken: 'shpat_abc123xyz789...',
```

Save the file.

## Step 3: Start Local Server (30 seconds)

Choose one option based on what you have installed:

### Option A: Python (Mac/Linux usually have it)
```bash
cd /path/to/aydinlatmakapimda
python3 -m http.server 8000
```

### Option B: Node.js
```bash
cd /path/to/aydinlatmakapimda
npx http-server -p 8000
```

### Option C: PHP
```bash
cd /path/to/aydinlatmakapimda
php -S localhost:8000
```

## Step 4: Get a Product Handle (30 seconds)

1. Go to your Shopify Admin → **Products**
2. Click any product
3. Scroll to **Search engine listing preview**
4. Look for the URL, it will show something like:
   ```
   https://your-store.com/products/product-handle-here
   ```
5. Copy the `product-handle-here` part

**Example:**
- Product: "LED Ceiling Light"
- Handle: `led-ceiling-light`

## Step 5: View Your Product Page! (10 seconds)

Open your browser and go to:

```
http://localhost:8000/product.html?handle=YOUR-PRODUCT-HANDLE
```

Replace `YOUR-PRODUCT-HANDLE` with the handle from Step 4.

**Example:**
```
http://localhost:8000/product.html?handle=led-ceiling-light
```

## ✅ What You Should See

- Product title and price
- Product images in a gallery (click to zoom)
- Variant selector (if product has variants like size/color)
- Quantity selector
- "Sepete Ekle" (Add to Cart) button
- Product description in tabs
- Similar products carousel (if configured in Shopify)

## 🛒 Test the Cart

1. Click **"Sepete Ekle"** button
2. Off-canvas cart sidebar should open from the right
3. You'll see your product with quantity and price
4. Try changing quantity with +/− buttons
5. Click **"Siparişi Tamamla"** to go to Shopify checkout

## 🎉 Success!

You now have a working product page! 

## Next Steps

### Customize Appearance
Edit `css/styles.css` to change colors, fonts, spacing, etc.

### Add Product Specifications
In Shopify Admin, add metafields to your product:
- Go to product → **Metafields**
- Add `custom.specifications` as JSON:
  ```json
  [
    ["Güç", "10W"],
    ["Renk", "Beyaz"],
    ["Malzeme", "Alüminyum"]
  ]
  ```

### Configure WhatsApp Button
Update in `js/config.js`:
```javascript
whatsappNumber: '905551234567',  // Your actual WhatsApp number
```

### Deploy to Production
- Upload files to Netlify, Vercel, GitHub Pages, or any static host
- Ensure HTTPS is enabled
- Update domain in Shopify settings if needed

## Troubleshooting

### "Lütfen Shopify mağaza alan adını güncelleyin"
→ You didn't update `storeDomain` in `js/config.js`

### "401 Unauthorized"
→ Invalid access token. Go back to Step 1 and get a new token

### "Product not found"
→ Check the product handle is correct and product is published

### Page is blank
→ Open browser console (F12) to see error messages

### Images don't load
→ Make sure product has images in Shopify Admin

## Getting Help

- Check `README.md` for detailed documentation
- Read `CONFIG_EXAMPLE.md` for advanced configuration
- Review browser console for error messages
- Verify all Shopify API permissions are enabled

## Common Gotchas

1. **File protocol doesn't work**: Must use `http://localhost`, not `file:///`
2. **Product not published**: Ensure product is available on "Online Store" channel
3. **Old browser**: Requires ES6+ support (Chrome 61+, Firefox 60+, Safari 11+)
4. **Typo in handle**: Product handles are case-sensitive and use dashes not spaces

---

**Enjoy building with Shopify! 🚀**
