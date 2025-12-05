export const SHOPIFY_CONFIG = {
    /**
     * Shopify Storefront API credentials
     * NOTE: Storefront access tokens are public but make sure rate limits are respected.
     */
    storeDomain: 'YOUR_STORE.myshopify.com',
    storefrontAccessToken: 'YOUR_STOREFRONT_ACCESS_TOKEN',
    apiVersion: '2024-01',

    /**
     * Optional defaults (used for demos before wiring up CMS/routing)
     */
    fallbackProductHandle: 'example-product',

    /**
     * WhatsApp settings for the sticky CTA
     */
    whatsappNumber: '905XXXXXXXXX', // country code + number (no + or spaces)
    whatsappMessageTemplate: 'Merhaba, {product} hakkında bilgi almak istiyorum: {url}',
};

export const STOREFRONT_ENDPOINT = `https://${SHOPIFY_CONFIG.storeDomain}/api/${SHOPIFY_CONFIG.apiVersion}/graphql.json`;

const CART_FRAGMENT = `
fragment CartFields on Cart {
    id
    createdAt
    updatedAt
    checkoutUrl
    estimatedCost {
        subtotalAmount {
            amount
            currencyCode
        }
        totalAmount {
            amount
            currencyCode
        }
    }
    lines(first: 50) {
        edges {
            node {
                id
                quantity
                estimatedCost {
                    subtotalAmount {
                        amount
                        currencyCode
                    }
                }
                merchandise {
                    ... on ProductVariant {
                        id
                        title
                        availableForSale
                        quantityAvailable
                        image {
                            url
                            altText
                        }
                        product {
                            title
                            handle
                            featuredImage {
                                url
                                altText
                            }
                        }
                        selectedOptions {
                            name
                            value
                        }
                        price {
                            amount
                            currencyCode
                        }
                    }
                }
            }
        }
    }
}
`;

export const GRAPHQL_DOCUMENTS = {
    productByHandle: `
        query getProductByHandle($handle: String!) {
            product(handle: $handle) {
                id
                title
                handle
                description
                descriptionHtml
                vendor
                productType
                tags
                availableForSale
                totalInventory
                onlineStoreUrl
                featuredImage {
                    url
                    altText
                }
                media(first: 10) {
                    edges {
                        node {
                            ... on MediaImage {
                                id
                                image {
                                    url
                                    altText
                                    width
                                    height
                                }
                            }
                        }
                    }
                }
                options(first: 10) {
                    id
                    name
                    values
                }
                variants(first: 100) {
                    edges {
                        node {
                            id
                            title
                            sku
                            availableForSale
                            quantityAvailable
                            requiresShipping
                            selectedOptions {
                                name
                                value
                            }
                            price {
                                amount
                                currencyCode
                            }
                            compareAtPrice {
                                amount
                                currencyCode
                            }
                            image {
                                url
                                altText
                            }
                        }
                    }
                }
                priceRange {
                    minVariantPrice {
                        amount
                        currencyCode
                    }
                    maxVariantPrice {
                        amount
                        currencyCode
                    }
                }
                metafields(identifiers: [
                    { namespace: "custom", key: "description" },
                    { namespace: "custom", key: "taksit" },
                    { namespace: "custom", key: "reviews" },
                    { namespace: "custom", key: "return_policy" },
                    { namespace: "custom", key: "specifications" },
                    { namespace: "custom", key: "features" }
                ]) {
                    namespace
                    key
                    value
                }
            }
        }
    `,
    productRecommendations: `
        query getProductRecommendations($productId: ID!) {
            productRecommendations(productId: $productId) {
                id
                title
                handle
                availableForSale
                onlineStoreUrl
                featuredImage {
                    url
                    altText
                }
                priceRange {
                    minVariantPrice {
                        amount
                        currencyCode
                    }
                }
            }
        }
    `,
    cartQuery: `
        query getCart($cartId: ID!) {
            cart(id: $cartId) {
                ...CartFields
            }
        }
        ${CART_FRAGMENT}
    `,
    cartCreate: `
        mutation cartCreate($lines: [CartLineInput!], $buyerIdentity: CartBuyerIdentityInput) {
            cartCreate(input: { lines: $lines, buyerIdentity: $buyerIdentity }) {
                cart {
                    ...CartFields
                }
                userErrors {
                    field
                    message
                }
            }
        }
        ${CART_FRAGMENT}
    `,
    cartLinesAdd: `
        mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
            cartLinesAdd(cartId: $cartId, lines: $lines) {
                cart {
                    ...CartFields
                }
                userErrors {
                    field
                    message
                }
            }
        }
        ${CART_FRAGMENT}
    `,
    cartLinesUpdate: `
        mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
            cartLinesUpdate(cartId: $cartId, lines: $lines) {
                cart {
                    ...CartFields
                }
                userErrors {
                    field
                    message
                }
            }
        }
        ${CART_FRAGMENT}
    `,
    cartLinesRemove: `
        mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
            cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
                cart {
                    ...CartFields
                }
                userErrors {
                    field
                    message
                }
            }
        }
        ${CART_FRAGMENT}
    `,
};

export function formatPrice(amount, currencyCode = 'TRY') {
    const value = Number.parseFloat(amount ?? 0);
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: currencyCode || 'TRY',
        minimumFractionDigits: 2,
    }).format(value);
}

export function getURLParameter(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}
