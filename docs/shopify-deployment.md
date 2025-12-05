# Shopify Deployment Guide

_Last updated: 2023-12-05_

> Use this guide to configure the Shopify storefront that powers **aydinlatmakapimda.com**. Each section cites the relevant Shopify navigation path and a placeholder screenshot reference (e.g., `img/private-app.png`). Capture and store the referenced screenshots inside `docs/img/` when you perform the setup.

## 0. Access & prerequisites

1. **Shopify roles** – You need owner or full admin access to the production store plus collaborator access to any staging store.
2. **Third-party IDs** – Obtain Google Tag Manager (GTM container ID), Facebook Pixel ID, and any payment-provider credentials from the marketing ops vault.
3. **Frontend secrets** – Confirm who operates the frontend hosting (Vercel, Netlify, etc.) so tokens can be injected securely via their secret manager rather than committed to Git.
4. **Change window** – Schedule DNS and checkout changes during a low-traffic maintenance window (~15 minutes of read-only mode is sufficient).

## 1. Create the private app & generate API tokens

### 1.1 Enable custom app development
1. In Shopify Admin, navigate to **Settings → Apps and sales channels → Develop apps**.
2. Click **Allow custom app development** and accept the risk acknowledgement.
   - _Screenshot: `img/develop-apps-toggle.png`_

### 1.2 Create the private app container
1. Still in **Develop apps**, click **Create an app**.
2. Name it `Aydinlatma Storefront` and set the app developer email to devops@aydinlatmakapimda.com.
3. Open the new app → **Configuration → Configure Storefront API scopes** and enable:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory`
   - `unauthenticated_read_checkouts`
   - `unauthenticated_write_checkouts`
   - `unauthenticated_read_customer_tags`
4. Under **Admin API integration**, add read-only scopes required for metafields and collections:
   - `read_products`, `read_product_listings`, `read_collection_listings`, `read_metafields`, `read_customers`
   - _Screenshot: `img/storefront-scope-config.png`_

### 1.3 Generate Storefront & Cart API tokens
1. Go to the app → **API credentials**.
2. Click **Install app** (if prompted) to reveal sensitive tokens.
3. Copy the following values immediately (Shopify will only show them once after creation):

| Token | Location | Notes |
| --- | --- | --- |
| Storefront API access token | API credentials → Storefront API | Used by the Next.js storefront for product/catalog queries. |
| Storefront API endpoint | API credentials → Storefront API | Format: `https://<store>.myshopify.com/api/2023-10/graphql.json`. |
| Admin API access token | API credentials → Admin API | Needed for server-side jobs (metafield sync, recommendations seeding). |
| Cart permalinks token | Admin → Apps → Shop settings | Needed if the frontend uses the Cart API instead of the Storefront Checkout API. |

- _Screenshots: `img/storefront-token.png`, `img/admin-token.png`_

Immediately store the tokens in the shared secret manager (1Password or AWS Secrets Manager). Never email or add them to version control.

### 1.4 Inject tokens into the frontend configuration
1. For each hosting environment, set the following environment variables:

```
SHOPIFY_DOMAIN=aydinlatmakapimda.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_URL=https://aydinlatmakapimda.myshopify.com/api/2023-10/graphql.json
NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=<Storefront API access token>
SHOPIFY_ADMIN_API_TOKEN=<Admin API access token>
SHOPIFY_CART_TOKEN=<Cart permalinks token, if used>
```

2. If the frontend uses Vercel, run `vercel env add <VAR>` for each secret; for Netlify use `netlify env:set`.
3. Trigger a redeploy so the new tokens take effect. Confirm the build logs show the env vars injected but never print their values.
4. Validate via curl or Postman:

```
curl -X POST "$NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_URL" \
  -H "X-Shopify-Storefront-Access-Token: $NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"{ shop { name } }"}'
```

## 2. Checkout customizations

### 2.1 Enable Company Name & Tax Number fields
1. Navigate to **Settings → Checkout → Customer information**.
2. Under **Customer contact method**, ensure "Email and phone" is enabled so B2B buyers can switch between channels.
3. Under **Fields**, set **Company name** to **Required**.
4. Add a custom field for the Tax Identification Number using the Shopify-provided **Tax ID** option (available under **Additional information** → **Add field** → **Tax ID (VAT, GST, etc.)**). Mark it **Required for B2B customers**.
5. Save and run a test checkout to verify both fields appear on the contact step and values land on the order details page.
   - _Screenshot: `img/checkout-fields.png`_

### 2.2 Configure payment methods (Credit Card + Bank Transfer)
1. Go to **Settings → Payments**.
2. Under **Shopify Payments** (or your chosen gateway), ensure credit card processing is **Activated** for Visa, MasterCard, Amex.
   - If Shopify Payments is unavailable in your region, configure iyzico/PayU/Stripe as a direct provider and capture the API keys in Shopify.
3. Under **Manual payment methods**, click **Add manual payment method → Create custom payment method**.
4. Name it `Banka Havalesi / EFT`, add instructions that include IBAN, account name, and the requirement to email proof of payment.
5. Enable **Automatically mark orders as paid** after manual review so the invoicing workflow is preserved.
   - _Screenshot: `img/payment-settings.png`_

### 2.3 Order Status page scripts (GTM + Facebook Pixel)
1. In **Settings → Checkout → Order status page**, locate **Additional scripts**.
2. Insert the GTM bootstrap snippet followed by a purchase dataLayer push. Example:

```html
<!-- Google Tag Manager -->
<script>
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id=GTM-XXXXXXX'+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXX');
</script>

<script>
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({
  event: 'purchase',
  ecommerce: {
    transaction_id: '{{ order.order_number }}',
    value: {{ total_price | money_without_currency }},
    tax: {{ tax_price | money_without_currency }},
    shipping: {{ shipping_price | money_without_currency }},
    currency: '{{ order.currency }}',
    items: [{% for line_item in line_items %}{
      item_id: '{{ line_item.product_id }}',
      item_name: '{{ line_item.title }}',
      price: {{ line_item.price | money_without_currency }},
      quantity: {{ line_item.quantity }}
    }{% unless forloop.last %},{% endunless %}{% endfor %}]
  }
});
</script>
```

3. Append the Facebook Pixel purchase event below the GTM block:

```html
<script>
fbq('init', 'PIXEL_ID');
fbq('track', 'Purchase', {
  value: {{ checkout.total_price | money_without_currency }},
  currency: '{{ checkout.currency }}'
});
</script>
```

4. Replace `GTM-XXXXXXX` and `PIXEL_ID` with the IDs from marketing. Save and place a test order (see checklist) to confirm the events fire exactly once.
   - _Screenshot: `img/order-status-scripts.png`_

## 3. Domain configuration (aydinlatmakapimda.com)

### 3.1 Connect the domain inside Shopify
1. Open **Settings → Domains**.
2. Click **Connect existing domain** and enter `aydinlatmakapimda.com`.
3. Shopify will display the required DNS records; keep the window open.
   - _Screenshot: `img/domain-connect.png`_

### 3.2 Update DNS at the registrar
1. Log into the registrar (likely GoDaddy or Turhost) using the shared credentials vault.
2. Create/Update the following records:
   - **A record** for `@` (apex) pointing to `23.227.38.65` (Shopify’s load balancer). TTL ≤ 600 seconds during cutover.
   - **CNAME record** for `www` pointing to `shops.myshopify.com`.
   - If a previous hosting provider managed DNS, remove conflicting A/CNAME entries to avoid propagation issues.
3. If email is hosted elsewhere, leave MX records untouched.

### 3.3 SSL activation
1. Return to Shopify **Domains**; the status should move from `Setup in progress` to `SSL pending` and finally `Connected` (usually within 15 minutes).
2. Do not enable **Force redirect all traffic to this domain** until SSL is active to avoid browser warnings.
3. Once green, enable automatic HTTPS redirection.
   - _Screenshot: `img/domain-ssl.png`_

### 3.4 Verification & smoke tests
1. Use `dig` or `nslookup` to confirm the DNS changes:
   - `dig aydinlatmakapimda.com +short`
   - `dig www.aydinlatmakapimda.com CNAME +short`
2. Browse to both the apex and www URLs; verify they redirect to the storefront without mixed-content warnings.
3. In Chrome DevTools → Security tab, confirm the certificate is issued to `*.myshopify.com` and valid.
4. Notify stakeholders when propagation is complete.

## 4. Shopify metafields, product recommendations, and collection handles

### 4.1 Create metafields for filters & tabs
Navigate to **Settings → Custom data → Products** and create the following definitions (namespaces are suggestions—keep them consistent with the frontend schema):

| Display name | Namespace & key | Type | Notes |
| --- | --- | --- | --- |
| Material | `filters.material` | Single line text | Powers the "Material" filter pill. |
| Room / Application | `filters.room` | List of single line text | Supports multi-select filter in the UI. |
| Color temperature (K) | `filters.color_temp` | Integer | Displayed as Kelvin and used for range slider. |
| Mounting type | `filters.mounting` | Single line text | Values like `ceiling`, `wall`, `table`. |
| Energy label | `filters.energy_class` | Single line text | Optional but shown as badge. |
| Installation Tab HTML | `tabs.installation` | Rich text | Renders the Installation tab content next to Description. |
| Warranty Tab HTML | `tabs.warranty` | Rich text | Populates Warranty tab. |
| Datasheet URL | `tabs.datasheet_url` | URL | Links to PDF downloads. |

- _Screenshot: `img/product-metafields.png`_

After creating the definitions, update at least one product per collection to confirm the frontend query (`product.metafields`) returns values via GraphQL. Use the Shopify GraphiQL app with:

```
{
  product(handle: "sample-handle") {
    metafield(namespace: "filters", key: "material") { value }
  }
}
```

### 4.2 Configure product recommendations
1. Install/launch the **Shopify Search & Discovery** app.
2. Under **Recommendations → Product recommendations**, enable **Related products** and **Complementary products**.
3. For each hero product, manually select complementary SKUs (e.g., bulbs, accessories) so the storefront carousel never loads empty.
4. Toggle **Dynamic recommendations** to ON but cap at 6 items to match the design grid.
5. Publish the configuration and verify the storefront’s `recommendedProducts` query resolves.
   - _Screenshot: `img/recommendations-config.png`_

### 4.3 Manage collection handles expected by the frontend
1. The frontend uses stable collection handles to populate landing sections. Confirm the following handles exist exactly as listed:

| Collection name | Handle | Usage |
| --- | --- | --- |
| Featured | `featured` | Homepage hero carousel. |
| New Arrivals | `new-arrivals` | "Just In" slider. |
| Best Sellers | `best-sellers` | Homepage social proof block. |
| Pendant Lighting | `pendant-lights` | Category landing page. |
| Ceiling Lighting | `ceiling-lights` | Category nav tile. |
| Accessories | `accessories` | PDP "Complete the look" feed. |

2. If handles differ, update them under **Products → Collections → Edit SEO** (handle field) and align redirects if necessary.
3. Document any additional handles in the frontend `.env` or `config/collections.json` file so other developers know the canonical list.
4. After adjustments, rerun a Storefront API query to confirm the handles resolve:

```
{
  collectionByHandle(handle: "best-sellers") {
    title
    products(first: 3) { edges { node { id title } } }
  }
}
```

- _Screenshot: `img/collection-handles.png`_

## 5. Acceptance checklist

Use this checklist before handing the environment to QA or marketing:

- [ ] **API smoke tests** – Run Storefront API queries (`shop { name }`, `collectionByHandle`) and Cart API mutations using the new tokens. Confirm no 401 errors.
- [ ] **Checkout invoice option** – Place a draft order selecting `Banka Havalesi / EFT`; ensure the instructions and Tax Number/Company Name fields are recorded on the order timeline.
- [ ] **Payment authorization** – Complete a live $1 credit-card order (refund immediately) to verify Shopify Payments is active.
- [ ] **Order status page analytics** – Use the [Shopify test order](https://help.shopify.com/en/manual/checkout-settings/test-orders) to ensure GTM `purchase` and Facebook `Purchase` events fire once and pass the correct revenue.
- [ ] **Domain status** – `dig` confirms `@` → `23.227.38.65`, `www` → `shops.myshopify.com`; browser lock shows valid SSL, and Shopify Domains page shows "Connected".
- [ ] **Metafields populated** – At least one product per collection has values for all required metafields; storefront filters/tabs render without empty states.
- [ ] **Recommendations populated** – Product detail pages display 2–6 recommendation cards with no placeholders.
- [ ] **Fallback plan documented** – Secret manager entry lists previous API tokens; manual payment method can be disabled quickly via Shopify Payments settings if checkout issues arise.

When every box is checked, note the completion in the deployment log and share the doc + screenshot pack with the wider team.
