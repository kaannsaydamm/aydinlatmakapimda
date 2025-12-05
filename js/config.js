(function(window, document) {
  'use strict';

  const CONFIG_URL = '/config.json';
  const DEFAULTS = {
    shopifyStorefrontDomain: '',
    shopifyStorefrontAccessToken: '',
    apiVersion: '2023-07',
    homepageCollections: [],
    defaultCollectionHandle: 'tum-urunler',
    collectionPageSize: 12,
    maxCollectionProducts: 120,
    searchSuggestionLimit: 5,
    metafieldFilterNamespace: 'custom'
  };

  let cachedConfig = null;
  let configPromise = null;

  function sanitizeDomain(domain) {
    if (!domain) {
      return '';
    }
    return domain.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  function parseJSON(value) {
    if (!value) {
      return undefined;
    }
    try {
      return JSON.parse(value);
    } catch (error) {
      console.warn('Failed to parse JSON value from data attribute:', error);
      return undefined;
    }
  }

  function normalizeConfig(rawConfig) {
    const normalized = { ...DEFAULTS, ...(rawConfig || {}) };
    normalized.shopifyStorefrontDomain = sanitizeDomain(normalized.shopifyStorefrontDomain);
    normalized.collectionPageSize = Number(normalized.collectionPageSize) || DEFAULTS.collectionPageSize;
    normalized.maxCollectionProducts = Number(normalized.maxCollectionProducts) || DEFAULTS.maxCollectionProducts;
    normalized.searchSuggestionLimit = Number(normalized.searchSuggestionLimit) || DEFAULTS.searchSuggestionLimit;
    if (!Array.isArray(normalized.homepageCollections)) {
      normalized.homepageCollections = DEFAULTS.homepageCollections;
    }
    return normalized;
  }

  function readInlineConfig() {
    const script = document.querySelector('script[data-shopify-domain][data-shopify-token]');
    if (!script) {
      return null;
    }

    return {
      shopifyStorefrontDomain: script.dataset.shopifyDomain,
      shopifyStorefrontAccessToken: script.dataset.shopifyToken,
      apiVersion: script.dataset.apiVersion,
      homepageCollections: parseJSON(script.dataset.homepageCollections),
      defaultCollectionHandle: script.dataset.defaultCollection,
      collectionPageSize: script.dataset.pageSize,
      maxCollectionProducts: script.dataset.maxProducts,
      searchSuggestionLimit: script.dataset.searchLimit,
      metafieldFilterNamespace: script.dataset.metafieldNamespace
    };
  }

  async function loadConfig() {
    if (cachedConfig) {
      return cachedConfig;
    }

    try {
      const response = await fetch(`${CONFIG_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Failed to load config.json');
      }
      const json = await response.json();
      cachedConfig = normalizeConfig(json);
      return cachedConfig;
    } catch (error) {
      const inlineConfig = readInlineConfig();
      if (inlineConfig) {
        cachedConfig = normalizeConfig(inlineConfig);
        return cachedConfig;
      }
      throw error;
    }
  }

  function ensureConfigPromise() {
    if (!configPromise) {
      configPromise = loadConfig();
    }
    return configPromise;
  }

  window.ShopifyConfig = {
    ready: () => ensureConfigPromise(),
    get: () => cachedConfig,
    refresh: () => {
      cachedConfig = null;
      configPromise = null;
      return ensureConfigPromise();
    }
  };
})(window, document);
