import { GRAPHQL_DOCUMENTS, SHOPIFY_CONFIG, STOREFRONT_ENDPOINT } from './config.js';

function assertConfig() {
    if (!SHOPIFY_CONFIG.storeDomain || SHOPIFY_CONFIG.storeDomain.includes('YOUR_STORE')) {
        throw new Error('Lütfen js/config.js dosyasındaki Shopify mağaza alan adını güncelleyin.');
    }

    if (
        !SHOPIFY_CONFIG.storefrontAccessToken ||
        SHOPIFY_CONFIG.storefrontAccessToken.includes('YOUR_STOREFRONT_ACCESS_TOKEN')
    ) {
        throw new Error('Lütfen js/config.js dosyasındaki Storefront API erişim anahtarını güncelleyin.');
    }
}

export class ShopifyStorefrontAPI {
    constructor(config = SHOPIFY_CONFIG) {
        this.config = config;
        this.endpoint = STOREFRONT_ENDPOINT;
        assertConfig();
    }

    async request(query, variables = {}) {
        const response = await fetch(this.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Shopify-Storefront-Access-Token': this.config.storefrontAccessToken,
            },
            body: JSON.stringify({ query, variables }),
        });

        if (!response.ok) {
            throw new Error(`Shopify Storefront API hatası: ${response.status} ${response.statusText}`);
        }

        const payload = await response.json();

        if (payload.errors) {
            console.error('GraphQL errors:', payload.errors);
            throw new Error(payload.errors[0]?.message || 'Storefront API isteği başarısız oldu');
        }

        return payload.data;
    }

    async getProductByHandle(handle) {
        const data = await this.request(GRAPHQL_DOCUMENTS.productByHandle, { handle });
        return data.product;
    }

    async getProductRecommendations(productId) {
        const data = await this.request(GRAPHQL_DOCUMENTS.productRecommendations, { productId });
        return data.productRecommendations || [];
    }

    async getCart(cartId) {
        const data = await this.request(GRAPHQL_DOCUMENTS.cartQuery, { cartId });
        return data.cart;
    }

    async createCart(lines = [], buyerIdentity) {
        const variables = { lines, buyerIdentity };
        const data = await this.request(GRAPHQL_DOCUMENTS.cartCreate, variables);
        const { cart, userErrors } = data.cartCreate;
        this.handleUserErrors(userErrors);
        return cart;
    }

    async addLines(cartId, lines) {
        const data = await this.request(GRAPHQL_DOCUMENTS.cartLinesAdd, { cartId, lines });
        const { cart, userErrors } = data.cartLinesAdd;
        this.handleUserErrors(userErrors);
        return cart;
    }

    async updateLines(cartId, lines) {
        const data = await this.request(GRAPHQL_DOCUMENTS.cartLinesUpdate, { cartId, lines });
        const { cart, userErrors } = data.cartLinesUpdate;
        this.handleUserErrors(userErrors);
        return cart;
    }

    async removeLines(cartId, lineIds) {
        const data = await this.request(GRAPHQL_DOCUMENTS.cartLinesRemove, { cartId, lineIds });
        const { cart, userErrors } = data.cartLinesRemove;
        this.handleUserErrors(userErrors);
        return cart;
    }

    handleUserErrors(errors = []) {
        if (errors.length) {
            throw new Error(errors.map(error => error.message).join(', '));
        }
    }
}
