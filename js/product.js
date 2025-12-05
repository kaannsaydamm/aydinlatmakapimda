import { ShopifyStorefrontAPI } from './api.js';
import { formatPrice, getURLParameter, SHOPIFY_CONFIG } from './config.js';
import { hideLoading, setButtonLoading, showLoading, showToast } from './ui.js';

export class ProductPage {
    constructor(cart, api = new ShopifyStorefrontAPI(), hooks = {}) {
        this.api = api;
        this.cart = cart;
        this.hooks = hooks;
        this.product = null;
        this.selectedVariant = null;
        this.quantity = 1;
        this.galleryMain = null;
        this.galleryThumbs = null;
        this.containerEl = document.getElementById('productContainer');
    }

    async init() {
        const handle = getURLParameter('handle') || SHOPIFY_CONFIG.fallbackProductHandle;
        if (!handle) {
            this.showError('Ürün bulunamadı', 'URL\'de "handle" parametresi eksik.');
            return;
        }

        try {
            showLoading();
            this.product = await this.api.getProductByHandle(handle);
            if (!this.product) {
                this.showError('Ürün bulunamadı', `"${handle}" adlı ürün bulunamadı.`);
                return;
            }

            this.renderProduct();
            this.initGallery();
            this.initWhatsAppCTA();
            this.selectDefaultVariant();
            this.loadRecommendations();
        } catch (error) {
            console.error('Ürün yüklenemedi:', error);
            this.showError('Ürün yüklenemedi', error.message);
        } finally {
            hideLoading();
        }
    }

    renderProduct() {
        if (!this.containerEl) return;

        const variants = this.product.variants.edges.map(({ node }) => node);
        const options = this.product.options || [];
        const hasOptions = options.length > 0 && !(options.length === 1 && options[0].name === 'Title');

        const descriptionMeta = this.getMetafieldValue('description') || this.product.descriptionHtml || this.product.description || '';
        const taksitMeta = this.getMetafieldValue('taksit') || '<p>Taksit bilgisi mevcut değil.</p>';
        const reviewsMeta = this.getMetafieldValue('reviews') || '<p>Henüz yorum bulunmuyor.</p>';
        const returnMeta = this.getMetafieldValue('return_policy') || '<p>İade politikası mevcut değil.</p>';
        const specs = this.parseSpecifications(this.getMetafieldValue('specifications'));

        this.containerEl.innerHTML = `
            <div class="row">
                <div class="col-lg-6 mb-4 mb-lg-0">
                    <div class="product-gallery">
                        <div class="swiper gallery-main" id="galleryMain">
                            <div class="swiper-wrapper">
                                ${this.renderMediaSlides()}
                            </div>
                            <div class="swiper-button-prev"></div>
                            <div class="swiper-button-next"></div>
                        </div>
                        <div class="swiper gallery-thumbs mt-3" id="galleryThumbs">
                            <div class="swiper-wrapper">
                                ${this.renderThumbnailSlides()}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <h1 class="product-title">${this.product.title}</h1>
                    <div id="productBadge" class="product-badge badge-in-stock">Stokta Var</div>
                    <div class="product-price" id="productPrice">${formatPrice(this.product.priceRange.minVariantPrice.amount)}</div>
                    ${hasOptions ? this.renderVariantSelectors(options, variants) : ''}
                    <div class="quantity-selector">
                        <label>Adet:</label>
                        <div class="quantity-input">
                            <button type="button" id="decreaseQty"><i class="bi bi-dash"></i></button>
                            <input type="number" id="quantityInput" min="1" value="1" />
                            <button type="button" id="increaseQty"><i class="bi bi-plus"></i></button>
                        </div>
                    </div>
                    <button class="btn btn-primary add-to-cart-btn" id="addToCartBtn">Sepete Ekle</button>
                </div>
            </div>

            <div class="product-tabs mt-5">
                <ul class="nav nav-tabs" role="tablist">
                    <li class="nav-item" role="presentation">
                        <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#tabDescription" type="button" role="tab">
                            Açıklama
                        </button>
                    </li>
                    ${specs.length > 0 ? `
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#tabSpecs" type="button" role="tab">
                            Özellikler
                        </button>
                    </li>
                    ` : ''}
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#tabTaksit" type="button" role="tab">
                            Taksit
                        </button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#tabReviews" type="button" role="tab">
                            Yorumlar
                        </button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#tabReturn" type="button" role="tab">
                            İade
                        </button>
                    </li>
                </ul>
                <div class="tab-content">
                    <div class="tab-pane fade show active" id="tabDescription" role="tabpanel">
                        <div class="tab-description">${descriptionMeta}</div>
                    </div>
                    ${specs.length > 0 ? `
                    <div class="tab-pane fade" id="tabSpecs" role="tabpanel">
                        <table class="specifications-table">
                            <tbody>
                                ${specs.map(([key, val]) => `<tr><td>${key}</td><td>${val}</td></tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                    ` : ''}
                    <div class="tab-pane fade" id="tabTaksit" role="tabpanel">
                        ${taksitMeta}
                    </div>
                    <div class="tab-pane fade" id="tabReviews" role="tabpanel">
                        ${reviewsMeta}
                    </div>
                    <div class="tab-pane fade" id="tabReturn" role="tabpanel">
                        ${returnMeta}
                    </div>
                </div>
            </div>
        `;

        this.bindProductEvents();
    }

    renderMediaSlides() {
        const media = this.product.media?.edges || [];
        if (media.length === 0) {
            return `<div class="swiper-slide"><img src="https://placehold.co/600x600" alt="${this.product.title}" /></div>`;
        }
        return media.map(({ node }) => {
            const imgUrl = node.image?.url || '';
            const altText = node.image?.altText || this.product.title;
            return `
                <div class="swiper-slide">
                    <a href="${imgUrl}" data-fancybox="gallery" data-caption="${altText}">
                        <img src="${imgUrl}" alt="${altText}" />
                    </a>
                </div>
            `;
        }).join('');
    }

    renderThumbnailSlides() {
        const media = this.product.media?.edges || [];
        if (media.length === 0) return '';
        return media.map(({ node }) => {
            const imgUrl = node.image?.url || '';
            const altText = node.image?.altText || this.product.title;
            return `<div class="swiper-slide"><img src="${imgUrl}" alt="${altText}" /></div>`;
        }).join('');
    }

    renderVariantSelectors(options, variants) {
        return options.map((option) => {
            if (option.name === 'Title') return '';
            return `
                <div class="variant-selector">
                    <label>${option.name}:</label>
                    <div class="variant-options" data-option-name="${option.name}">
                        ${option.values.map((value) => {
                            const available = variants.some((v) => 
                                v.availableForSale && 
                                v.selectedOptions.some((so) => so.name === option.name && so.value === value)
                            );
                            return `
                                <button 
                                    type="button" 
                                    class="variant-option ${!available ? 'disabled' : ''}" 
                                    data-option-value="${value}"
                                    ${!available ? 'disabled' : ''}
                                >
                                    ${value}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    bindProductEvents() {
        const addToCartBtn = document.getElementById('addToCartBtn');
        const qtyInput = document.getElementById('quantityInput');
        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');

        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => this.handleAddToCart());
        }

        if (qtyInput) {
            qtyInput.addEventListener('change', (e) => {
                this.quantity = Math.max(1, parseInt(e.target.value, 10) || 1);
                qtyInput.value = this.quantity;
            });
        }

        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', () => {
                this.quantity = Math.max(1, this.quantity - 1);
                if (qtyInput) qtyInput.value = this.quantity;
            });
        }

        if (increaseBtn) {
            increaseBtn.addEventListener('click', () => {
                this.quantity += 1;
                if (qtyInput) qtyInput.value = this.quantity;
            });
        }

        document.querySelectorAll('.variant-option').forEach((btn) => {
            btn.addEventListener('click', () => this.handleVariantSelect(btn));
        });
    }

    selectDefaultVariant() {
        const variants = this.product.variants.edges.map(({ node }) => node);
        const available = variants.find((v) => v.availableForSale);
        this.selectedVariant = available || variants[0] || null;
        this.updateProductUI();
        this.highlightSelectedOptions();
    }

    highlightSelectedOptions() {
        if (!this.selectedVariant || !this.selectedVariant.selectedOptions) return;

        const containers = document.querySelectorAll('.variant-options');
        containers.forEach((container) => {
            const optionName = container.dataset.optionName;
            const activeOption = this.selectedVariant.selectedOptions.find((opt) => opt.name === optionName);

            container.querySelectorAll('.variant-option').forEach((btn) => {
                const isSelected = activeOption && btn.dataset.optionValue === activeOption.value;
                btn.classList.toggle('selected', Boolean(isSelected));
            });
        });
    }

    handleVariantSelect(button) {
        if (button.classList.contains('disabled')) return;

        const optionName = button.closest('.variant-options').dataset.optionName;
        const optionValue = button.dataset.optionValue;

        button.closest('.variant-options').querySelectorAll('.variant-option').forEach((b) => {
            b.classList.remove('selected');
        });
        button.classList.add('selected');

        const currentSelections = {};
        document.querySelectorAll('.variant-options').forEach((container) => {
            const name = container.dataset.optionName;
            const selectedBtn = container.querySelector('.variant-option.selected');
            if (selectedBtn) {
                currentSelections[name] = selectedBtn.dataset.optionValue;
            }
        });

        const variants = this.product.variants.edges.map(({ node }) => node);
        const matched = variants.find((v) => {
            return v.selectedOptions.every((so) => currentSelections[so.name] === so.value);
        });

        if (matched) {
            this.selectedVariant = matched;
            this.updateProductUI();
        }
    }

    updateProductUI() {
        const priceEl = document.getElementById('productPrice');
        const badgeEl = document.getElementById('productBadge');
        const addToCartBtn = document.getElementById('addToCartBtn');

        if (!this.selectedVariant) return;

        const { price, compareAtPrice, availableForSale, quantityAvailable } = this.selectedVariant;
        let priceHtml = formatPrice(price.amount, price.currencyCode);
        if (compareAtPrice) {
            priceHtml += `<span class="product-price-compare">${formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)}</span>`;
        }
        if (priceEl) priceEl.innerHTML = priceHtml;

        if (badgeEl) {
            badgeEl.classList.remove('badge-in-stock', 'badge-out-stock', 'badge-low-stock');
            if (!availableForSale || quantityAvailable === 0) {
                badgeEl.textContent = 'Stokta Yok';
                badgeEl.classList.add('badge-out-stock');
            } else if (quantityAvailable <= 5) {
                badgeEl.textContent = 'Son Birkaç Adet';
                badgeEl.classList.add('badge-low-stock');
            } else {
                badgeEl.textContent = 'Stokta Var';
                badgeEl.classList.add('badge-in-stock');
            }
        }

        if (addToCartBtn) {
            addToCartBtn.disabled = !availableForSale || quantityAvailable === 0;
        }
    }

    async handleAddToCart() {
        if (!this.selectedVariant || !this.selectedVariant.availableForSale) {
            showToast('Bu varyant şu anda mevcut değil', 'error');
            return;
        }

        const addToCartBtn = document.getElementById('addToCartBtn');
        try {
            setButtonLoading(addToCartBtn, true, 'Ekleniyor...');
            await this.cart.addLine(this.selectedVariant.id, this.quantity);
            this.cart.openMiniCart();
        } catch (error) {
            console.error('Sepete eklenirken hata oluştu:', error);
            showToast('Sepete eklenemedi: ' + error.message, 'error');
        } finally {
            setButtonLoading(addToCartBtn, false);
        }
    }

    initGallery() {
        const mainEl = document.getElementById('galleryMain');
        const thumbsEl = document.getElementById('galleryThumbs');
        if (!mainEl) return;

        const navigationEls = {
            nextEl: mainEl.querySelector('.swiper-button-next'),
            prevEl: mainEl.querySelector('.swiper-button-prev'),
        };

        if (this.hooks?.initGallery) {
            const instances = this.hooks.initGallery({
                mainEl,
                thumbsEl,
                mainSelector: '#galleryMain',
                thumbSelector: '#galleryThumbs',
                navigation: navigationEls,
            }) || {};
            this.galleryMain = instances.main;
            this.galleryThumbs = instances.thumbs;
        } else if (typeof Swiper !== 'undefined') {
            this.galleryThumbs = thumbsEl
                ? new Swiper(thumbsEl, {
                      spaceBetween: 10,
                      slidesPerView: 'auto',
                      freeMode: true,
                      watchSlidesProgress: true,
                  })
                : null;

            this.galleryMain = new Swiper(mainEl, {
                spaceBetween: 10,
                navigation: navigationEls.nextEl && navigationEls.prevEl ? navigationEls : undefined,
                thumbs: this.galleryThumbs ? { swiper: this.galleryThumbs } : undefined,
            });
        }

        if (this.hooks?.bindLightbox) {
            this.hooks.bindLightbox('[data-fancybox="gallery"]');
        } else if (typeof Fancybox !== 'undefined') {
            Fancybox.bind('[data-fancybox="gallery"]', {});
        }
    }

    initWhatsAppCTA() {
        const ctaEl = document.getElementById('whatsappCTA');
        if (!ctaEl) return;

        const message = SHOPIFY_CONFIG.whatsappMessageTemplate
            .replace('{product}', this.product.title)
            .replace('{url}', window.location.href);

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${SHOPIFY_CONFIG.whatsappNumber}?text=${encodedMessage}`;
        ctaEl.href = whatsappUrl;
        ctaEl.style.display = 'flex';
    }

    getMetafieldValue(key) {
        if (!this.product.metafields) return null;
        const meta = this.product.metafields.find((m) => m && m.key === key);
        return meta?.value || null;
    }

    parseSpecifications(specsString) {
        if (!specsString) return [];
        try {
            const parsed = JSON.parse(specsString);
            if (Array.isArray(parsed)) return parsed;
            if (typeof parsed === 'object') return Object.entries(parsed);
        } catch {
            return [];
        }
        return [];
    }

    async loadRecommendations() {
        try {
            const recommendations = await this.api.getProductRecommendations(this.product.id);
            if (recommendations && recommendations.length > 0) {
                this.renderRecommendations(recommendations);
            }
        } catch (error) {
            console.warn('Öneriler yüklenemedi:', error);
        }
    }

    renderRecommendations(products) {
        const sectionEl = document.getElementById('recommendationsSection');
        const containerEl = document.getElementById('recommendationsContainer');
        if (!sectionEl || !containerEl) return;

        sectionEl.style.display = 'block';
        containerEl.innerHTML = `
            <div class="swiper recommendations-swiper">
                <div class="swiper-wrapper">
                    ${products.map((p) => this.renderRecommendationCard(p)).join('')}
                </div>
                <div class="swiper-button-prev"></div>
                <div class="swiper-button-next"></div>
            </div>
        `;

        if (typeof Swiper !== 'undefined') {
            const sliderEl = containerEl.querySelector('.recommendations-swiper');
            const navigation = {
                nextEl: sliderEl?.querySelector('.swiper-button-next') || undefined,
                prevEl: sliderEl?.querySelector('.swiper-button-prev') || undefined,
            };

            new Swiper(sliderEl, {
                slidesPerView: 1,
                spaceBetween: 20,
                navigation,
                breakpoints: {
                    576: { slidesPerView: 2 },
                    768: { slidesPerView: 3 },
                    992: { slidesPerView: 4 },
                },
            });
        }
    }

    renderRecommendationCard(product) {
        const image = product.featuredImage?.url || 'https://placehold.co/300x300';
        const price = formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode);
        const url = `product.html?handle=${product.handle}`;
        return `
            <div class="swiper-slide">
                <a href="${url}" class="recommendation-card">
                    <img src="${image}" alt="${product.title}" class="recommendation-card-image" />
                    <div class="recommendation-card-body">
                        <div class="recommendation-card-title">${product.title}</div>
                        <div class="recommendation-card-price">${price}</div>
                    </div>
                </a>
            </div>
        `;
    }

    showError(title, message) {
        if (!this.containerEl) return;
        this.containerEl.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <h4 class="alert-heading">${title}</h4>
                <p>${message}</p>
            </div>
        `;
    }
}
