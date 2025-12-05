import { ShopifyStorefrontAPI } from './api.js';
import { formatPrice } from './config.js';
import { showToast, updateCartCount } from './ui.js';

const bootstrapGlobal = typeof window !== 'undefined' ? window.bootstrap : undefined;

const CART_ID_KEY = 'ak_cart_id';
const CART_STATE_KEY = 'ak_cart_state';

export class CartManager {
    constructor(api = new ShopifyStorefrontAPI()) {
        this.api = api;
        this.cartId = null;
        this.cart = null;
        this.cartItemsEl = document.getElementById('cartItems');
        this.cartSummaryEl = document.getElementById('cartSummary');
        this.cartSubtotalEl = document.getElementById('cartSubtotal');
        this.emptyCartEl = document.getElementById('emptyCart');
        this.checkoutBtn = document.getElementById('checkoutBtn');
        this.offcanvasEl = document.getElementById('miniCart');
        this.offcanvas = this.offcanvasEl && bootstrapGlobal?.Offcanvas
            ? bootstrapGlobal.Offcanvas.getOrCreateInstance(this.offcanvasEl)
            : null;

        this.bindEvents();
        this.restoreFromStorage();
        this.renderCart();
    }

    bindEvents() {
        if (this.checkoutBtn) {
            this.checkoutBtn.addEventListener('click', () => {
                if (this.cart?.checkoutUrl) {
                    window.location.href = this.cart.checkoutUrl;
                } else {
                    showToast('Checkout bağlantısı oluşturulamadı', 'error');
                }
            });
        }

        if (this.cartItemsEl) {
            this.cartItemsEl.addEventListener('click', async (event) => {
                const actionEl = event.target.closest('[data-cart-action]');
                if (!actionEl) return;
                const { cartAction, lineId } = actionEl.dataset;
                if (!lineId) return;

                try {
                    switch (cartAction) {
                        case 'increment':
                            await this.changeQuantity(lineId, 1);
                            break;
                        case 'decrement':
                            await this.changeQuantity(lineId, -1);
                            break;
                        case 'remove':
                            await this.removeLine(lineId);
                            break;
                        default:
                            break;
                    }
                } catch (error) {
                    console.error('Sepet güncellenemedi:', error);
                    showToast('Sepet güncellenemedi: ' + error.message, 'error');
                }
            });
        }
    }

    restoreFromStorage() {
        try {
            const cachedCart = localStorage.getItem(CART_STATE_KEY);
            const cachedId = localStorage.getItem(CART_ID_KEY);
            if (cachedCart) {
                this.cart = JSON.parse(cachedCart);
                this.cartId = this.cart?.id || cachedId;
            } else if (cachedId) {
                this.cartId = cachedId;
            }
        } catch (error) {
            console.warn('Sepet durumu okunamadı:', error);
        }
    }

    persistCart() {
        if (this.cartId) {
            localStorage.setItem(CART_ID_KEY, this.cartId);
        }
        if (this.cart) {
            localStorage.setItem(CART_STATE_KEY, JSON.stringify(this.cart));
        }
    }

    async init() {
        if (this.cartId) {
            try {
                const latestCart = await this.api.getCart(this.cartId);
                this.setCart(latestCart);
                return this.cart;
            } catch (error) {
                console.warn('Sepet yüklenirken hata oluştu, yeni sepet oluşturulacak:', error);
            }
        }

        return this.createCart();
    }

    async createCart(lines = []) {
        this.cart = await this.api.createCart(lines);
        this.cartId = this.cart.id;
        this.persistCart();
        this.renderCart();
        return this.cart;
    }

    setCart(cart) {
        this.cart = cart;
        this.cartId = cart?.id || null;
        this.persistCart();
        this.renderCart();
    }

    async addLine(variantId, quantity) {
        if (!this.cartId) {
            await this.createCart();
        }

        const lines = [{ merchandiseId: variantId, quantity }];
        const updatedCart = await this.api.addLines(this.cartId, lines);
        this.setCart(updatedCart);
        showToast('Ürün sepete eklendi', 'success');
        return updatedCart;
    }

    async changeQuantity(lineId, delta) {
        const line = this.cart?.lines?.edges?.find(({ node }) => node.id === lineId);
        if (!line) return;

        const newQuantity = line.node.quantity + delta;
        if (newQuantity <= 0) {
            return this.removeLine(lineId);
        }

        const lines = [{ id: lineId, quantity: newQuantity }];
        const updatedCart = await this.api.updateLines(this.cartId, lines);
        this.setCart(updatedCart);
        return updatedCart;
    }

    async removeLine(lineId) {
        const updatedCart = await this.api.removeLines(this.cartId, [lineId]);
        this.setCart(updatedCart);
        showToast('Ürün sepetten kaldırıldı', 'info');
        return updatedCart;
    }

    getLineCount() {
        return this.cart?.lines?.edges?.reduce((sum, { node }) => sum + node.quantity, 0) || 0;
    }

    renderCart() {
        const lines = this.cart?.lines?.edges || [];
        const hasItems = lines.length > 0;

        if (this.emptyCartEl) this.emptyCartEl.style.display = hasItems ? 'none' : 'block';
        if (this.cartItemsEl) this.cartItemsEl.style.display = hasItems ? 'block' : 'none';
        if (this.cartSummaryEl) this.cartSummaryEl.style.display = hasItems ? 'block' : 'none';

        updateCartCount(this.getLineCount());

        if (hasItems && this.cartItemsEl) {
            this.cartItemsEl.innerHTML = lines.map(({ node }) => this.renderCartItem(node)).join('');
        } else if (this.cartItemsEl) {
            this.cartItemsEl.innerHTML = '';
        }

        if (this.cartSubtotalEl) {
            const amount = this.cart?.estimatedCost?.subtotalAmount?.amount || 0;
            const currency = this.cart?.estimatedCost?.subtotalAmount?.currencyCode || 'TRY';
            this.cartSubtotalEl.textContent = formatPrice(amount, currency);
        }
    }

    renderCartItem(line) {
        const merchandise = line.merchandise;
        const product = merchandise?.product;
        const image = merchandise?.image?.url || product?.featuredImage?.url;
        const title = product?.title || merchandise?.title || 'Ürün';
        const options = merchandise?.selectedOptions?.map((opt) => `${opt.name}: ${opt.value}`).join(' • ');
        const price = formatPrice(
            line.estimatedCost?.subtotalAmount?.amount || merchandise?.price?.amount || 0,
            line.estimatedCost?.subtotalAmount?.currencyCode || merchandise?.price?.currencyCode || 'TRY'
        );

        return `
            <div class="cart-item" data-line-id="${line.id}">
                <img src="${image || 'https://placehold.co/80x80'}" alt="${merchandise?.title || ''}" class="cart-item-image" />
                <div class="cart-item-info">
                    <div class="cart-item-title">${title}</div>
                    <div class="cart-item-variant">${options || merchandise?.title || ''}</div>
                    <div class="cart-item-actions">
                        <div class="cart-item-quantity">
                            <button type="button" data-cart-action="decrement" data-line-id="${line.id}">
                                <i class="bi bi-dash"></i>
                            </button>
                            <span>${line.quantity}</span>
                            <button type="button" data-cart-action="increment" data-line-id="${line.id}">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                        <span class="cart-item-price">${price}</span>
                    </div>
                    <button type="button" class="cart-item-remove" data-cart-action="remove" data-line-id="${line.id}">
                        <i class="bi bi-trash me-1"></i> Kaldır
                    </button>
                </div>
            </div>
        `;
    }

    openMiniCart() {
        if (!this.offcanvas && this.offcanvasEl && bootstrapGlobal?.Offcanvas) {
            this.offcanvas = bootstrapGlobal.Offcanvas.getOrCreateInstance(this.offcanvasEl);
        }

        if (this.offcanvas) {
            this.offcanvas.show();
        }
    }
}
