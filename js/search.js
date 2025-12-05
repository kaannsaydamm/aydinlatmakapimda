(function(window, document, $) {
  'use strict';

  const ShopifySearch = {
    client: window.ShopifyClient,
    config: null,
    debounceTimer: null,
    currentRequestId: 0,

    async init() {
      await this.client.init();
      this.config = window.ShopifyConfig.get();

      const $input = $('[data-search-input]');
      if (!$input.length) {
        return;
      }

      if (typeof $.fn.autocomplete === 'function') {
        this.setupAutocomplete($input);
      } else {
        this.setupFallback($input);
      }
    },

    setupAutocomplete($input) {
      const limit = this.config.searchSuggestionLimit || 5;
      const collectionLimit = Math.max(1, Math.ceil(limit / 2));

      $input.autocomplete({
        minLength: 2,
        delay: 0,
        source: (request, response) => {
          const requestId = ++this.currentRequestId;
          this.performSearch(request.term, limit, collectionLimit)
            .then(results => {
              if (requestId !== this.currentRequestId) {
                return;
              }
              response(this.buildAutocompleteItems(results, request.term));
            })
            .catch(() => response([]));
        },
        focus: () => false,
        select: (event, ui) => {
          if (ui.item?.url) {
            window.location.href = ui.item.url;
          }
          return false;
        }
      }).autocomplete('instance')._renderItem = (ul, item) => this.renderSuggestion(ul, item);

      $input.on('keydown', (event) => {
        if (event.key === 'Enter') {
          const term = $input.val().trim();
          if (term.length >= 2) {
            window.location.href = `/search?q=${encodeURIComponent(term)}`;
          }
        }
      });
    },

    setupFallback($input) {
      const limit = this.config.searchSuggestionLimit || 5;
      const collectionLimit = Math.max(1, Math.ceil(limit / 2));
      const $results = $('<div class="search-results"></div>').insertAfter($input);

      $input.on('input', () => {
        const term = $input.val().trim();
        clearTimeout(this.debounceTimer);

        if (term.length < 2) {
          $results.empty().hide();
          return;
        }

        this.debounceTimer = setTimeout(() => {
          const requestId = ++this.currentRequestId;
          this.performSearch(term, limit, collectionLimit)
            .then(results => {
              if (requestId !== this.currentRequestId) {
                return;
              }
              this.renderFallbackResults($results, results, term);
            })
            .catch(() => {
              $results.empty().hide();
            });
        }, 250);
      });

      $input.on('keydown', (event) => {
        if (event.key === 'Enter') {
          const term = $input.val().trim();
          if (term.length >= 2) {
            window.location.href = `/search?q=${encodeURIComponent(term)}`;
          }
        }
      });

      $(document).on('click', (event) => {
        if (!$(event.target).closest('[data-search-input], .search-results').length) {
          $results.empty().hide();
        }
      });
    },

    async performSearch(term, productLimit, collectionLimit) {
      if (term.length < 2) {
        return { products: [], collections: [] };
      }
      try {
        return await this.client.search(term, productLimit, collectionLimit, true);
      } catch (error) {
        console.error('Search failed:', error);
        return { products: [], collections: [] };
      }
    },

    buildAutocompleteItems(results, term) {
      const items = [];
      results.products.forEach(product => {
        items.push({
          label: product.title,
          value: product.title,
          term,
          type: 'product',
          data: product,
          url: `/products/${product.handle}`
        });
      });

      results.collections.forEach(collection => {
        items.push({
          label: collection.title,
          value: collection.title,
          term,
          type: 'collection',
          data: collection,
          url: `/collection.html?handle=${encodeURIComponent(collection.handle)}`
        });
      });

      return items;
    },

    renderSuggestion(ul, item) {
      const $li = $('<li class="search-result-item"></li>');
      if (item.type === 'collection') {
        $li.append(this.buildCollectionSuggestion(item));
      } else {
        $li.append(this.buildProductSuggestion(item));
      }
      return $li.appendTo(ul);
    },

    buildProductSuggestion(item) {
      const product = item.data;
      const image = product.featuredImage || product.images?.edges?.[0]?.node;
      const priceInfo = this.client.getPrice(product);
      const stock = this.client.getStockStatus(product);
      const highlighted = this.highlightMatch(product.title, item.term);

      return `
        <a href="${item.url}" class="search-result-link">
          <div class="search-result-content">
            ${image ? `<img src="${image.url}" alt="${product.title}" class="search-result-image">` : ''}
            <div class="search-result-info">
              <div class="search-result-title">${highlighted}</div>
              ${product.vendor ? `<div class="search-result-vendor">${product.vendor}</div>` : ''}
              <div class="search-result-price">
                ${priceInfo.hasDiscount
                  ? `<span class="compare-at-price">${this.client.formatPrice(priceInfo.compareAtPrice, priceInfo.currency)}</span>`
                  : ''}
                <span class="price">${this.client.formatPrice(priceInfo.price, priceInfo.currency)}</span>
              </div>
              <div class="search-result-stock ${stock.class}">${stock.text}</div>
            </div>
          </div>
        </a>
      `;
    },

    buildCollectionSuggestion(item) {
      const collection = item.data;
      const image = collection.image;
      const highlighted = this.highlightMatch(collection.title, item.term);
      const description = collection.description
        ? this.highlightMatch(collection.description.slice(0, 100), item.term)
        : '';

      return `
        <a href="${item.url}" class="search-result-link search-result-collection">
          <div class="search-result-content">
            ${image ? `<img src="${image.url}" alt="${collection.title}" class="search-result-image">` : ''}
            <div class="search-result-info">
              <div class="search-result-title">${highlighted}</div>
              <div class="search-result-type">Koleksiyon</div>
              ${description ? `<p class="search-result-description">${description}...</p>` : ''}
            </div>
          </div>
        </a>
      `;
    },

    renderFallbackResults($container, results, term) {
      if (!results.products.length && !results.collections.length) {
        $container.html('<div class="search-no-results">Sonuç bulunamadı</div>').show();
        return;
      }

      const sections = [];

      if (results.products.length) {
        const items = results.products
          .map(product => this.buildProductSuggestion({
            data: product,
            term,
            url: `/products/${product.handle}`
          }))
          .join('');
        sections.push(`
          <div class="search-section">
            <p class="search-section-title">Ürünler</p>
            ${items}
          </div>
        `);
      }

      if (results.collections.length) {
        const items = results.collections
          .map(collection => this.buildCollectionSuggestion({
            data: collection,
            term,
            url: `/collection.html?handle=${encodeURIComponent(collection.handle)}`
          }))
          .join('');
        sections.push(`
          <div class="search-section">
            <p class="search-section-title">Koleksiyonlar</p>
            ${items}
          </div>
        `);
      }

      const seeAll = `
        <a class="search-see-all" href="/search?q=${encodeURIComponent(term)}">
          Tüm sonuçları gör →
        </a>
      `;

      $container.html(sections.join('') + seeAll).show();
    },

    highlightMatch(text = '', term = '') {
      if (!term) {
        return text;
      }
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'gi');
      return text.replace(regex, '<mark>$1</mark>');
    }
  };

  window.ShopifySearch = ShopifySearch;

  if (typeof $ !== 'undefined') {
    $(document).ready(() => {
      if ($('[data-search-input]').length) {
        ShopifySearch.init().catch(err => console.error('Failed to init search:', err));
      }
    });
  }
})(window, document, window.jQuery);
