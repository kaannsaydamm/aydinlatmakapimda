(function(window, document) {
  'use strict';

  const CollectionPage = {
    client: window.ShopifyClient,
    config: null,
    state: {
      handle: null,
      allProducts: [],
      filteredProducts: [],
      filters: {
        brands: new Set(),
        price: { min: null, max: null },
        specs: new Map()
      },
      sort: 'featured',
      pageSize: 12,
      currentPage: 1
    },
    ui: {},
    filterOptions: {
      brands: [],
      specs: {}
    },
    priceBounds: { min: 0, max: 0 },

    async init(handleFromDom) {
      await this.client.init();
      this.config = window.ShopifyConfig.get();
      this.state.pageSize = this.config.collectionPageSize || 12;
      this.state.handle = this.resolveHandle(handleFromDom);
      this.captureElements();
      this.toggleLoading(true);
      await this.loadCollectionProducts();
      this.buildFilterOptions();
      this.renderFilters();
      this.attachEvents();
      this.toggleLoading(false);
      this.renderAll();
    },

    resolveHandle(handleFromDom) {
      if (handleFromDom) {
        return handleFromDom;
      }
      const params = new URLSearchParams(window.location.search);
      return params.get('handle') || this.config.defaultCollectionHandle;
    },

    captureElements() {
      this.ui.grid = document.querySelector('[data-collection-products]');
      this.ui.filterPanel = document.querySelector('[data-collection-filters]');
      this.ui.pagination = document.querySelector('[data-collection-pagination]');
      this.ui.resultCount = document.querySelector('[data-results-count]');
      this.ui.sort = document.querySelector('[data-sort]');
      this.ui.activeFilters = document.querySelector('[data-active-filters]');
      this.ui.title = document.querySelector('[data-collection-title]');
      this.ui.description = document.querySelector('[data-collection-description]');
    },

    toggleLoading(isLoading) {
      if (!this.ui.grid) {
        return;
      }
      if (isLoading) {
        this.ui.grid.innerHTML = '<div class="loading">Ürünler yükleniyor...</div>';
      }
    },

    async loadCollectionProducts() {
      const maxProducts = this.config.maxCollectionProducts || 120;
      const chunkSize = Math.min(50, this.state.pageSize * 2);
      let cursor = null;
      let hasNextPage = true;
      let collectionInfo = null;
      const aggregated = [];

      while (hasNextPage && aggregated.length < maxProducts) {
        const result = await this.client.getCollectionProducts(
          this.state.handle,
          Math.min(chunkSize, maxProducts - aggregated.length),
          cursor,
          true
        );

        if (!result) {
          break;
        }

        if (!collectionInfo) {
          collectionInfo = {
            title: result.collection.title,
            description: result.collection.description,
            image: result.collection.image
          };
        }

        const products = result.products || [];
        products.forEach(product => {
          product.__brand = this.client.getMetafieldValue(product, 'brand') || product.vendor;
          product.__specs = this.extractSpecs(product);
          aggregated.push(product);
        });

        hasNextPage = result.pageInfo?.hasNextPage;
        cursor = result.pageInfo?.endCursor || null;

        if (!hasNextPage) {
          break;
        }
      }

      this.state.collectionInfo = collectionInfo;
      this.state.allProducts = aggregated;
      this.state.filteredProducts = [...aggregated];
    },

    extractSpecs(product) {
      const namespace = this.config.metafieldFilterNamespace || 'custom';
      const nodes = (product.metafields?.edges || []).map(edge => edge.node);
      const specs = {};

      nodes.forEach(node => {
        if (node.namespace !== namespace || !node.key || !node.value) {
          return;
        }
        specs[node.key] = node.value;
      });

      return specs;
    },

    buildFilterOptions() {
      const brandSet = new Set();
      const specMap = new Map();
      let minPrice = Number.POSITIVE_INFINITY;
      let maxPrice = 0;

      this.state.allProducts.forEach(product => {
        if (product.__brand) {
          brandSet.add(product.__brand);
        }

        const price = parseFloat(product.priceRange.minVariantPrice.amount);
        if (!Number.isNaN(price)) {
          minPrice = Math.min(minPrice, price);
          maxPrice = Math.max(maxPrice, price);
        }

        const specs = product.__specs || {};
        Object.entries(specs).forEach(([key, value]) => {
          if (!specMap.has(key)) {
            specMap.set(key, new Set());
          }
          specMap.get(key).add(value);
        });
      });

      this.priceBounds = {
        min: Number.isFinite(minPrice) ? Math.floor(minPrice) : 0,
        max: Number.isFinite(maxPrice) ? Math.ceil(maxPrice) : 0
      };

      this.filterOptions.brands = Array.from(brandSet).sort((a, b) => a.localeCompare(b, 'tr'));
      this.filterOptions.specs = {};
      specMap.forEach((values, key) => {
        this.filterOptions.specs[key] = Array.from(values).sort((a, b) => a.localeCompare(b, 'tr'));
      });
    },

    renderFilters() {
      if (!this.ui.filterPanel) {
        return;
      }

      const brandSection = this.filterOptions.brands.length
        ? `
          <div class="filter-group">
            <h3 class="filter-title">Marka</h3>
            <div class="filter-options">
              ${this.filterOptions.brands.map(brand => `
                <label class="filter-option">
                  <input type="checkbox" value="${brand}" data-filter="brand">
                  <span>${brand}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `
        : '';

      const priceSection = this.priceBounds.max > this.priceBounds.min
        ? `
          <div class="filter-group">
            <h3 class="filter-title">Fiyat Aralığı</h3>
            <div class="filter-price">
              <input type="number" data-filter="price-min" min="${this.priceBounds.min}" max="${this.priceBounds.max}" value="${this.priceBounds.min}">
              <span>-</span>
              <input type="number" data-filter="price-max" min="${this.priceBounds.min}" max="${this.priceBounds.max}" value="${this.priceBounds.max}">
            </div>
          </div>
        `
        : '';

      const specsSections = Object.keys(this.filterOptions.specs).length
        ? Object.entries(this.filterOptions.specs).map(([key, values]) => `
            <div class="filter-group" data-spec="${key}">
              <h3 class="filter-title">${this.formatSpecLabel(key)}</h3>
              <div class="filter-options">
                ${values.map(value => `
                  <label class="filter-option">
                    <input type="checkbox" value="${value}" data-filter="spec" data-spec-key="${key}">
                    <span>${value}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')
        : '';

      this.ui.filterPanel.innerHTML = `
        <div class="filter-panel">
          <div class="filter-header">
            <h2>Filtreler</h2>
            <button type="button" class="link-button" data-action="clear-filters">Temizle</button>
          </div>
          ${brandSection}
          ${priceSection}
          ${specsSections}
        </div>
      `;

      if (priceSection) {
        this.state.filters.price.min = this.priceBounds.min;
        this.state.filters.price.max = this.priceBounds.max;
      }
    },

    attachEvents() {
      if (this.ui.filterPanel) {
        this.ui.filterPanel.addEventListener('change', (event) => {
          const target = event.target;
          if (target.matches('[data-filter="brand"]')) {
            this.handleBrandFilterChange(target);
          } else if (target.matches('[data-filter="spec"]')) {
            this.handleSpecFilterChange(target);
          } else if (target.matches('[data-filter="price-min"], [data-filter="price-max"]')) {
            this.handlePriceChange();
          }
        });

        this.ui.filterPanel.addEventListener('click', (event) => {
          const button = event.target.closest('[data-action="clear-filters"]');
          if (button) {
            this.resetFilters();
            this.applyFilters();
          }
        });
      }

      if (this.ui.sort) {
        this.ui.sort.addEventListener('change', (event) => {
          this.state.sort = event.target.value;
          this.state.currentPage = 1;
          this.applyFilters();
        });
      }

      if (this.ui.pagination) {
        this.ui.pagination.addEventListener('click', (event) => {
          const button = event.target.closest('[data-page]');
          if (!button) {
            return;
          }
          const page = Number(button.dataset.page);
          if (!Number.isNaN(page) && page !== this.state.currentPage) {
            this.state.currentPage = page;
            this.renderProducts();
            this.renderPagination();
            this.scrollToTop();
          }
        });
      }

      if (this.ui.activeFilters) {
        this.ui.activeFilters.addEventListener('click', (event) => {
          const chip = event.target.closest('[data-chip]');
          if (!chip) {
            return;
          }
          this.removeFilterChip(chip.dataset.chipType, chip.dataset.chipValue, chip.dataset.specKey);
        });
      }
    },

    handleBrandFilterChange(input) {
      if (input.checked) {
        this.state.filters.brands.add(input.value);
      } else {
        this.state.filters.brands.delete(input.value);
      }
      this.applyFilters();
    },

    handleSpecFilterChange(input) {
      const key = input.dataset.specKey;
      if (!this.state.filters.specs.has(key)) {
        this.state.filters.specs.set(key, new Set());
      }
      const set = this.state.filters.specs.get(key);
      if (input.checked) {
        set.add(input.value);
      } else {
        set.delete(input.value);
        if (set.size === 0) {
          this.state.filters.specs.delete(key);
        }
      }
      this.applyFilters();
    },

    handlePriceChange() {
      const minInput = this.ui.filterPanel.querySelector('[data-filter="price-min"]');
      const maxInput = this.ui.filterPanel.querySelector('[data-filter="price-max"]');
      const min = minInput ? Number(minInput.value) : null;
      const max = maxInput ? Number(maxInput.value) : null;
      this.state.filters.price.min = Number.isNaN(min) ? null : min;
      this.state.filters.price.max = Number.isNaN(max) ? null : max;
      this.applyFilters();
    },

    removeFilterChip(type, value, specKey) {
      if (type === 'brand') {
        this.state.filters.brands.delete(value);
        const checkbox = this.ui.filterPanel.querySelector(`[data-filter="brand"][value="${value}"]`);
        if (checkbox) {
          checkbox.checked = false;
        }
      } else if (type === 'price') {
        this.state.filters.price = { min: this.priceBounds.min, max: this.priceBounds.max };
        const minInput = this.ui.filterPanel.querySelector('[data-filter="price-min"]');
        const maxInput = this.ui.filterPanel.querySelector('[data-filter="price-max"]');
        if (minInput) minInput.value = this.priceBounds.min;
        if (maxInput) maxInput.value = this.priceBounds.max;
      } else if (type === 'spec' && specKey) {
        const set = this.state.filters.specs.get(specKey);
        if (set) {
          set.delete(value);
          if (set.size === 0) {
            this.state.filters.specs.delete(specKey);
          }
        }
        const checkbox = this.ui.filterPanel.querySelector(`[data-filter="spec"][data-spec-key="${specKey}"][value="${value}"]`);
        if (checkbox) {
          checkbox.checked = false;
        }
      }
      this.applyFilters();
    },

    resetFilters() {
      this.state.filters = {
        brands: new Set(),
        price: { min: this.priceBounds.min, max: this.priceBounds.max },
        specs: new Map()
      };

      this.ui.filterPanel.querySelectorAll('input[type="checkbox"]').forEach(input => {
        input.checked = false;
      });

      const minInput = this.ui.filterPanel.querySelector('[data-filter="price-min"]');
      const maxInput = this.ui.filterPanel.querySelector('[data-filter="price-max"]');
      if (minInput) minInput.value = this.priceBounds.min;
      if (maxInput) maxInput.value = this.priceBounds.max;
    },

    applyFilters() {
      const { brands, price, specs } = this.state.filters;
      const priceMin = price.min;
      const priceMax = price.max;
      const activeSpecKeys = Array.from(specs.keys());

      const filtered = this.state.allProducts.filter(product => {
        if (brands.size && (!product.__brand || !brands.has(product.__brand))) {
          return false;
        }

        const productPrice = parseFloat(product.priceRange.minVariantPrice.amount);
        if (priceMin !== null && productPrice < priceMin) {
          return false;
        }
        if (priceMax !== null && productPrice > priceMax) {
          return false;
        }

        if (activeSpecKeys.length) {
          const matchesSpecs = activeSpecKeys.every(key => {
            const selectedValues = specs.get(key);
            if (!selectedValues || selectedValues.size === 0) {
              return true;
            }
            const productValue = product.__specs?.[key];
            return productValue ? selectedValues.has(productValue) : false;
          });
          if (!matchesSpecs) {
            return false;
          }
        }

        return true;
      });

      this.state.filteredProducts = filtered;
      this.applySorting();
      this.state.currentPage = 1;
      this.renderAll();
      this.client.clearCache(`collection_${this.state.handle}_filters`);
    },

    applySorting() {
      switch (this.state.sort) {
        case 'price-asc':
          this.state.filteredProducts.sort((a, b) => this.getPrice(a) - this.getPrice(b));
          break;
        case 'price-desc':
          this.state.filteredProducts.sort((a, b) => this.getPrice(b) - this.getPrice(a));
          break;
        case 'newest':
          this.state.filteredProducts.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          break;
        case 'az':
          this.state.filteredProducts.sort((a, b) => a.title.localeCompare(b.title, 'tr'));
          break;
        case 'za':
          this.state.filteredProducts.sort((a, b) => b.title.localeCompare(a.title, 'tr'));
          break;
        default:
          break;
      }
    },

    getPrice(product) {
      return parseFloat(product.priceRange.minVariantPrice.amount) || 0;
    },

    renderAll() {
      this.renderHero();
      this.renderProducts();
      this.renderPagination();
      this.renderResultCount();
      this.renderActiveFilters();
    },

    renderHero() {
      if (this.ui.title && this.state.collectionInfo?.title) {
        this.ui.title.textContent = this.state.collectionInfo.title;
      }
      if (this.ui.description) {
        this.ui.description.textContent = this.state.collectionInfo?.description || '';
      }
    },

    renderProducts() {
      if (!this.ui.grid) {
        return;
      }

      const start = (this.state.currentPage - 1) * this.state.pageSize;
      const end = start + this.state.pageSize;
      const products = this.state.filteredProducts.slice(start, end);

      if (products.length === 0) {
        this.ui.grid.innerHTML = '<div class="empty">Bu filtrelerle eşleşen ürün bulunamadı.</div>';
        return;
      }

      this.ui.grid.innerHTML = '';
      products.forEach(product => {
        this.ui.grid.appendChild(this.createProductCard(product));
      });
    },

    renderPagination() {
      if (!this.ui.pagination) {
        return;
      }

      const totalPages = Math.ceil(this.state.filteredProducts.length / this.state.pageSize);
      if (totalPages <= 1) {
        this.ui.pagination.innerHTML = '';
        return;
      }

      const buttons = [];
      if (this.state.currentPage > 1) {
        buttons.push(`<button type="button" class="pagination-btn" data-page="${this.state.currentPage - 1}">‹</button>`);
      }

      for (let page = 1; page <= totalPages; page++) {
        const activeClass = page === this.state.currentPage ? 'active' : '';
        buttons.push(`<button type="button" class="pagination-btn ${activeClass}" data-page="${page}">${page}</button>`);
      }

      if (this.state.currentPage < totalPages) {
        buttons.push(`<button type="button" class="pagination-btn" data-page="${this.state.currentPage + 1}">›</button>`);
      }

      this.ui.pagination.innerHTML = buttons.join('');
    },

    renderResultCount() {
      if (!this.ui.resultCount) {
        return;
      }
      const count = this.state.filteredProducts.length;
      this.ui.resultCount.textContent = `${count} ürün listeleniyor`;
    },

    renderActiveFilters() {
      if (!this.ui.activeFilters) {
        return;
      }

      const chips = [];

      this.state.filters.brands.forEach(brand => {
        chips.push(this.createChipTemplate('brand', brand, brand));
      });

      if (this.state.filters.price.min !== null || this.state.filters.price.max !== null) {
        const min = this.state.filters.price.min ?? this.priceBounds.min;
        const max = this.state.filters.price.max ?? this.priceBounds.max;
        chips.push(this.createChipTemplate('price', `${min}-${max}`, `${min} - ${max}`));
      }

      this.state.filters.specs.forEach((values, key) => {
        values.forEach(value => {
          const label = `${this.formatSpecLabel(key)}: ${value}`;
          chips.push(this.createChipTemplate('spec', value, label, key));
        });
      });

      this.ui.activeFilters.innerHTML = chips.length ? chips.join('') : '<span class="muted">Filtre seçilmedi</span>';
    },

    createChipTemplate(type, value, label, specKey) {
      const attrs = [`data-chip="true"`, `data-chip-type="${type}"`, `data-chip-value="${value}"`];
      if (specKey) {
        attrs.push(`data-spec-key="${specKey}"`);
      }
      return `<button type="button" class="filter-chip" ${attrs.join(' ')}>${label} <span aria-hidden="true">×</span></button>`;
    },

    createProductCard(product) {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.dataset.productId = product.id;

      const image = product.featuredImage || product.images?.edges?.[0]?.node;
      const imageUrl = image?.url || 'https://via.placeholder.com/300x300?text=Ürün';
      const imageAlt = image?.altText || product.title;

      const priceInfo = this.client.getPrice(product);
      const stockStatus = this.client.getStockStatus(product);
      const compareAtHtml = priceInfo.hasDiscount
        ? `<span class="compare-at-price">${this.client.formatPrice(priceInfo.compareAtPrice, priceInfo.currency)}</span>`
        : '';
      const discountBadge = priceInfo.hasDiscount
        ? `<span class="badge badge-discount">-${priceInfo.discountPercent}%</span>`
        : '';

      card.innerHTML = `
        <a href="/products/${product.handle}" class="product-link">
          <div class="product-image-wrapper">
            <img src="${imageUrl}" alt="${imageAlt}" class="product-image" loading="lazy">
            ${discountBadge ? `<div class="product-badges">${discountBadge}</div>` : ''}
          </div>
          <div class="product-info">
            <p class="product-vendor">${product.__brand || ''}</p>
            <h3 class="product-title">${product.title}</h3>
            <div class="product-price">
              ${compareAtHtml}
              <span class="price">${this.client.formatPrice(priceInfo.price, priceInfo.currency)}</span>
            </div>
            <div class="product-stock ${stockStatus.class}">${stockStatus.text}</div>
            ${this.renderSpecSummary(product.__specs)}
          </div>
        </a>
      `;

      return card;
    },

    renderSpecSummary(specs = {}) {
      const entries = Object.entries(specs).slice(0, 3);
      if (!entries.length) {
        return '';
      }
      const items = entries.map(([key, value]) => `<li><strong>${this.formatSpecLabel(key)}:</strong> ${value}</li>`).join('');
      return `<ul class="product-specs">${items}</ul>`;
    },

    formatSpecLabel(key) {
      return key
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());
    },

    scrollToTop() {
      if (!this.ui.grid) {
        return;
      }
      this.ui.grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.querySelector('[data-collection-products]');
    if (!grid) {
      return;
    }
    const handle = grid.dataset.collectionHandle;
    CollectionPage.init(handle).catch(error => {
      console.error('Collection page initialization failed:', error);
    });
  });

  window.CollectionPage = CollectionPage;
})(window, document);
