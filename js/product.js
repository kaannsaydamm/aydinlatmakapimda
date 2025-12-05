(function(window, document, $) {
  'use strict';

  const ProductRenderer = {
    client: window.ShopifyClient,
    config: null,
    metafieldNamespace: 'custom',
    saleMetafieldKeys: ['deal_end_date', 'sale_end_date', 'sale_ends_at', 'kampanya_bitis'],

    async init() {
      await this.client.init();
      this.config = window.ShopifyConfig.get();
      this.metafieldNamespace = this.config?.metafieldFilterNamespace || 'custom';
      
      if (!this.config || !this.config.homepageCollections || this.config.homepageCollections.length === 0) {
        console.warn('No homepage collections configured');
        return;
      }

      const sections = this.config.homepageCollections
        .map(section => ({
          ...section,
          container: document.querySelector(section.target)
        }))
        .filter(section => {
          if (!section.container) {
            console.warn(`Container not found for selector: ${section.target}`);
            return false;
          }
          if (!section.handle) {
            console.warn('Homepage collection config is missing handle:', section);
            return false;
          }
          return true;
        });

      await Promise.all(sections.map(section => this.loadCollection(section)));
    },

    async loadCollection(collectionConfig) {
      const container = collectionConfig.container || document.querySelector(collectionConfig.target);
      const { handle } = collectionConfig;
      
      if (!container) {
        console.warn(`Container not found: ${collectionConfig.target}`);
        return;
      }

      try {
        container.innerHTML = '<div class="loading">Yükleniyor...</div>';
        
        const result = await this.client.getCollectionProducts(handle, 12);
        
        if (!result || !result.products || result.products.length === 0) {
          container.innerHTML = '<div class="empty">Henüz ürün bulunmamaktadır</div>';
          return;
        }

        const products = result.products;
        const fragment = document.createDocumentFragment();
        products.forEach(product => {
          fragment.appendChild(this.createProductCard(product));
        });
        
        container.innerHTML = '';
        container.appendChild(fragment);
      } catch (error) {
        console.error(`Error loading collection ${handle}:`, error);
        container.innerHTML = '<div class="error">Ürünler yüklenirken bir hata oluştu</div>';
      }
    },

    createProductCard(product) {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.dataset.productId = product.id;
      card.dataset.productHandle = product.handle;

      const image = product.featuredImage || product.images?.edges?.[0]?.node;
      const imageUrl = image ? image.url : 'https://via.placeholder.com/300x300?text=No+Image';
      const imageAlt = image ? (image.altText || product.title) : product.title;

      const priceInfo = this.client.getPrice(product);
      const stockStatus = this.client.getStockStatus(product);
      const badge = this.client.getMetafieldValue(product, 'badge', this.metafieldNamespace);
      
      let dealEndDate = null;
      for (const key of this.saleMetafieldKeys) {
        const value = this.client.getMetafieldValue(product, key, this.metafieldNamespace);
        if (value) {
          dealEndDate = value;
          break;
        }
      }

      const badgeHtml = badge ? `<span class="badge badge-${badge.toLowerCase().replace(/\s+/g, '-')}">${badge}</span>` : '';
      const discountBadge = priceInfo.hasDiscount
        ? `<span class="badge badge-discount">%${priceInfo.discountPercent} İndirim</span>`
        : '';

      const compareAtPriceHtml = priceInfo.hasDiscount
        ? `<span class="compare-at-price">${this.client.formatPrice(priceInfo.compareAtPrice, priceInfo.currency)}</span>`
        : '';

      const countdownHtml = dealEndDate && priceInfo.hasDiscount
        ? `<div class="countdown" data-end-date="${dealEndDate}"></div>`
        : '';

      const stockClass = stockStatus.class;
      const stockText = stockStatus.text;

      card.innerHTML = `
        <a href="/products/${product.handle}" class="product-link">
          <div class="product-image-wrapper">
            <img src="${imageUrl}" alt="${imageAlt}" class="product-image" loading="lazy">
            <div class="product-badges">
              ${badgeHtml}
              ${discountBadge}
            </div>
          </div>
          <div class="product-info">
            <h3 class="product-title">${product.title}</h3>
            ${product.vendor ? `<p class="product-vendor">${product.vendor}</p>` : ''}
            <div class="product-price">
              ${compareAtPriceHtml}
              <span class="price">${this.client.formatPrice(priceInfo.price, priceInfo.currency)}</span>
            </div>
            <div class="product-stock ${stockClass}">
              <span class="stock-icon"></span>
              <span class="stock-text">${stockText}</span>
            </div>
            ${countdownHtml}
          </div>
        </a>
      `;

      if (dealEndDate && priceInfo.hasDiscount) {
        this.initCountdown(card.querySelector('.countdown'), dealEndDate);
      }

      return card;
    },

    initCountdown(element, endDateString) {
      if (!element) {
        return;
      }

      const endDate = new Date(endDateString);
      
      const updateCountdown = () => {
        const now = new Date();
        const diff = endDate - now;

        if (diff <= 0) {
          element.innerHTML = '<span class="countdown-ended">Kampanya sona erdi</span>';
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        const parts = [];
        if (days > 0) parts.push(`${days}g`);
        parts.push(`${String(hours).padStart(2, '0')}s`);
        parts.push(`${String(minutes).padStart(2, '0')}d`);
        parts.push(`${String(seconds).padStart(2, '0')}sn`);

        element.innerHTML = `
          <span class="countdown-label">Kampanya bitiş:</span>
          <span class="countdown-timer">${parts.join(' ')}</span>
        `;

        setTimeout(updateCountdown, 1000);
      };

      updateCountdown();
    }
  };

  if (typeof $ !== 'undefined' && $.fn) {
    $(document).ready(() => {
      if (document.querySelector('[data-featured-grid], [data-deal-grid]')) {
        ProductRenderer.init().catch(err => {
          console.error('Failed to initialize product renderer:', err);
        });
      }
    });
  } else {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        ProductRenderer.init().catch(err => {
          console.error('Failed to initialize product renderer:', err);
        });
      });
    } else {
      ProductRenderer.init().catch(err => {
        console.error('Failed to initialize product renderer:', err);
      });
    }
  }

  window.ProductRenderer = ProductRenderer;

})(window, document, window.jQuery);
