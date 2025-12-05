(function(window) {
  'use strict';

  const FIFTEEN_MINUTES = 15 * 60 * 1000;
  const MAX_RETRIES = 3;
  const RETRY_BASE_DELAY = 300;

  const QUERIES = {
    PRODUCT_FRAGMENT: `
      fragment ProductFields on Product {
        id
        handle
        title
        description
        vendor
        productType
        tags
        createdAt
        availableForSale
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
        compareAtPriceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        featuredImage {
          url
          altText
        }
        images(first: 6) {
          edges {
            node {
              id
              url
              altText
              width
              height
            }
          }
        }
        variants(first: 20) {
          edges {
            node {
              id
              availableForSale
              currentlyNotInStock
              quantityAvailable
              sku
              title
              priceV2 {
                amount
                currencyCode
              }
              compareAtPriceV2 {
                amount
                currencyCode
              }
            }
          }
        }
        metafields(first: 20) {
          edges {
            node {
              namespace
              key
              value
              type
            }
          }
        }
      }
    `,

    COLLECTION_PRODUCTS: `
      query CollectionProducts($handle: String!, $first: Int!, $after: String) {
        collection(handle: $handle) {
          id
          handle
          title
          description
          image {
            url
            altText
          }
          productsCount
          products(first: $first, after: $after) {
            pageInfo {
              hasNextPage
              endCursor
            }
            edges {
              cursor
              node {
                ...ProductFields
              }
            }
          }
        }
      }
    `,

    COLLECTIONS_BY_HANDLE: `
      query CollectionsByHandle($handlesQuery: String!, $count: Int!, $productLimit: Int!) {
        collections(first: $count, query: $handlesQuery) {
          edges {
            node {
              id
              handle
              title
              description
              image {
                url
                altText
              }
              products(first: $productLimit) {
                edges {
                  node {
                    ...ProductFields
                  }
                }
              }
            }
          }
        }
      }
    `,

    SEARCH_RESOURCES: `
      query SearchResources($term: String!, $productLimit: Int!, $collectionLimit: Int!) {
        products(first: $productLimit, query: $term) {
          edges {
            node {
              ...ProductFields
            }
          }
        }
        collections(first: $collectionLimit, query: $term) {
          edges {
            node {
              id
              handle
              title
              description
              image {
                url
                altText
              }
            }
          }
        }
      }
    `,

    PRODUCT_RECOMMENDATIONS: `
      query ProductRecommendations($productId: ID!) {
        productRecommendations(productId: $productId) {
          ...ProductFields
        }
      }
    `,

    VARIANT_AVAILABILITY: `
      query VariantAvailability($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on ProductVariant {
            id
            title
            sku
            availableForSale
            currentlyNotInStock
            quantityAvailable
          }
        }
      }
    `
  };

  class CacheManager {
    constructor(ttl = FIFTEEN_MINUTES) {
      this.ttl = ttl;
      this.prefix = 'shopify_cache:';
      this.storage = this.getStorage();
    }

    getStorage() {
      try {
        const storage = window.localStorage;
        const testKey = `${this.prefix}__test__`;
        storage.setItem(testKey, '1');
        storage.removeItem(testKey);
        return storage;
      } catch (error) {
        console.warn('localStorage kullanılamıyor. Önbellek devre dışı.');
        return null;
      }
    }

    buildKey(key) {
      return `${this.prefix}${key}`;
    }

    get(key) {
      if (!this.storage) {
        return null;
      }
      const cacheKey = this.buildKey(key);
      const raw = this.storage.getItem(cacheKey);
      if (!raw) {
        return null;
      }
      try {
        const payload = JSON.parse(raw);
        if (!payload.expiresAt || payload.expiresAt < Date.now()) {
          this.storage.removeItem(cacheKey);
          return null;
        }
        return payload.data;
      } catch (error) {
        this.storage.removeItem(cacheKey);
        return null;
      }
    }

    set(key, data, ttl = this.ttl) {
      if (!this.storage) {
        return;
      }
      const cacheKey = this.buildKey(key);
      const payload = {
        data,
        expiresAt: Date.now() + ttl
      };
      try {
        this.storage.setItem(cacheKey, JSON.stringify(payload));
      } catch (error) {
        console.warn('Önbelleğe yazılamadı:', error);
      }
    }

    clear(match) {
      if (!this.storage) {
        return;
      }
      for (let i = this.storage.length - 1; i >= 0; i--) {
        const key = this.storage.key(i);
        if (key && key.startsWith(this.prefix) && (!match || key.includes(match))) {
          this.storage.removeItem(key);
        }
      }
    }
  }

  function hashPayload(payload) {
    const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
    let hash = 0;
    for (let i = 0; i < serialized.length; i += 1) {
      hash = (hash << 5) - hash + serialized.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(16);
  }

  class ShopifyGraphQLClient {
    constructor() {
      this.config = null;
      this.cache = new CacheManager();
      this.pendingRequests = new Map();
    }

    async init() {
      if (!this.config) {
        this.config = await window.ShopifyConfig.ready();
      }
      return this;
    }

    get endpoint() {
      return `https://${this.config.shopifyStorefrontDomain}/api/${this.config.apiVersion}/graphql.json`;
    }

    get headers() {
      return {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': this.config.shopifyStorefrontAccessToken
      };
    }

    buildCacheKey(scope, payload) {
      return `${scope}:${hashPayload(payload)}`;
    }

    async request(query, variables = {}, cacheKey = null) {
      await this.init();

      if (cacheKey) {
        const cached = this.cache.get(cacheKey);
        if (cached) {
          return cached;
        }
      }

      const requestKey = JSON.stringify({ q: query, v: variables });
      if (this.pendingRequests.has(requestKey)) {
        return this.pendingRequests.get(requestKey);
      }

      const body = {
        query: `${QUERIES.PRODUCT_FRAGMENT}\n${query}`,
        variables
      };

      const promise = this.fetchWithRetry(body);
      this.pendingRequests.set(requestKey, promise);

      try {
        const data = await promise;
        if (cacheKey) {
          this.cache.set(cacheKey, data);
        }
        return data;
      } finally {
        this.pendingRequests.delete(requestKey);
      }
    }

    async fetchWithRetry(body, attempt = 1) {
      try {
        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: this.headers,
          body: JSON.stringify(body)
        });

        if (!response.ok) {
          if (response.status >= 500 && attempt < MAX_RETRIES) {
            await this.delay(RETRY_BASE_DELAY * attempt);
            return this.fetchWithRetry(body, attempt + 1);
          }
          throw new Error(`GraphQL request failed: ${response.status} ${response.statusText}`);
        }

        const payload = await response.json();
        if (payload.errors && payload.errors.length) {
          const isThrottled = payload.errors.some(err => /throttled/i.test(err.message));
          if (isThrottled && attempt < MAX_RETRIES) {
            await this.delay(RETRY_BASE_DELAY * attempt * 2);
            return this.fetchWithRetry(body, attempt + 1);
          }
          throw new Error(payload.errors.map(err => err.message).join(', '));
        }

        return payload.data;
      } catch (error) {
        if (attempt < MAX_RETRIES) {
          await this.delay(RETRY_BASE_DELAY * attempt);
          return this.fetchWithRetry(body, attempt + 1);
        }
        throw error;
      }
    }

    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    normalizeProducts(connection) {
      return (connection?.edges || []).map(edge => edge.node);
    }

    async getCollectionsByHandles(handles = [], productsPerCollection = 12) {
      if (!handles.length) {
        return [];
      }
      const handlesQuery = handles.map(handle => `handle:${handle}`).join(' OR ');
      const cacheKey = this.buildCacheKey('collections-by-handle', { handles, productsPerCollection });
      const data = await this.request(
        QUERIES.COLLECTIONS_BY_HANDLE,
        {
          handlesQuery,
          count: handles.length,
          productLimit: productsPerCollection
        },
        cacheKey
      );

      return (data.collections?.edges || []).map(edge => ({
        ...edge.node,
        products: this.normalizeProducts(edge.node.products)
      }));
    }

    async getCollectionProducts(handle, first = 20, after = null, useCache = true) {
      const cacheKey = useCache
        ? this.buildCacheKey('collection-products', { handle, first, after })
        : null;

      const data = await this.request(
        QUERIES.COLLECTION_PRODUCTS,
        { handle, first, after },
        cacheKey
      );

      if (!data.collection) {
        return null;
      }

      return {
        collection: {
          id: data.collection.id,
          handle: data.collection.handle,
          title: data.collection.title,
          description: data.collection.description,
          image: data.collection.image,
          productsCount: data.collection.productsCount
        },
        products: this.normalizeProducts(data.collection.products),
        pageInfo: data.collection.products?.pageInfo || { hasNextPage: false, endCursor: null }
      };
    }

    async search(term, productLimit = 5, collectionLimit = 3, useCache = true) {
      if (!term) {
        return { products: [], collections: [] };
      }
      const cacheKey = useCache
        ? this.buildCacheKey('search', { term, productLimit, collectionLimit })
        : null;

      const data = await this.request(
        QUERIES.SEARCH_RESOURCES,
        { term, productLimit, collectionLimit },
        cacheKey
      );

      return {
        products: this.normalizeProducts(data.products),
        collections: (data.collections?.edges || []).map(edge => edge.node)
      };
    }

    async searchProducts(queryString, first = 10, useCache = true) {
      const { products } = await this.search(queryString, first, 0, useCache);
      return products;
    }

    async getProductRecommendations(productId, useCache = true) {
      if (!productId) {
        return [];
      }
      const cacheKey = useCache ? this.buildCacheKey('recommendations', { productId }) : null;
      const data = await this.request(
        QUERIES.PRODUCT_RECOMMENDATIONS,
        { productId },
        cacheKey
      );
      return data.productRecommendations || [];
    }

    async getVariantAvailability(variantIds = []) {
      if (!variantIds.length) {
        return [];
      }
      const cacheKey = this.buildCacheKey('variant-availability', { variantIds });
      const data = await this.request(
        QUERIES.VARIANT_AVAILABILITY,
        { ids: variantIds },
        cacheKey
      );
      return data.nodes || [];
    }

    clearCache(pattern) {
      this.cache.clear(pattern);
    }

    getStockStatus(product) {
      if (!product) {
        return { available: false, text: 'Bilinmiyor', class: 'out-of-stock' };
      }
      if (!product.availableForSale) {
        return { available: false, text: 'Tükendi', class: 'out-of-stock' };
      }
      const firstVariant = product.variants?.edges?.[0]?.node;
      if (firstVariant && typeof firstVariant.quantityAvailable === 'number') {
        if (firstVariant.quantityAvailable <= 0 || firstVariant.currentlyNotInStock) {
          return { available: false, text: 'Tükendi', class: 'out-of-stock' };
        }
        if (firstVariant.quantityAvailable <= 5) {
          return { available: true, text: `Son ${firstVariant.quantityAvailable} ürün`, class: 'low-stock' };
        }
      }
      return { available: true, text: 'Stokta Var', class: 'in-stock' };
    }

    getMetafieldValue(product, key, namespace = 'custom') {
      if (!product?.metafields) {
        return null;
      }
      const nodes = Array.isArray(product.metafields)
        ? product.metafields
        : (product.metafields.edges || []).map(edge => edge.node);
      const metafield = nodes.find(field => field.namespace === namespace && field.key === key);
      return metafield ? metafield.value : null;
    }

    getPrice(product) {
      const amount = parseFloat(product?.priceRange?.minVariantPrice?.amount ?? 0) || 0;
      const currency = product?.priceRange?.minVariantPrice?.currencyCode || 'TRY';
      const compareAmount = product?.compareAtPriceRange?.minVariantPrice?.amount;
      const compareValue = compareAmount ? parseFloat(compareAmount) : null;
      const hasDiscount = Boolean(compareValue && compareValue > amount);
      const discountPercent = hasDiscount ? Math.round(((compareValue - amount) / compareValue) * 100) : 0;
      return {
        price: amount,
        currency,
        compareAtPrice: compareValue,
        hasDiscount,
        discountPercent
      };
    }

    formatPrice(amount, currency = 'TRY') {
      const parsed = typeof amount === 'number' ? amount : parseFloat(amount || 0);
      const formatter = new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency
      });
      return formatter.format(Number.isFinite(parsed) ? parsed : 0);
    }
  }

  window.ShopifyClient = new ShopifyGraphQLClient();
})(window);
