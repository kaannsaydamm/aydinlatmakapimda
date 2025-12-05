import { ShopifyStorefrontAPI } from './api.js';
import { CartManager } from './cart.js';
import { ProductPage } from './product.js';

const AppHooks = {
    initGallery({ mainEl, thumbsEl, mainSelector, thumbSelector, navigation }) {
        if (typeof Swiper === 'undefined' || !mainEl) {
            console.warn('Swiper bulunamadı');
            return {};
        }

        let thumbsInstance = null;
        if (thumbsEl) {
            thumbsInstance = new Swiper(thumbSelector || thumbsEl, {
                spaceBetween: 10,
                slidesPerView: 'auto',
                freeMode: true,
                watchSlidesProgress: true,
            });
        }

        const mainInstance = new Swiper(mainSelector || mainEl, {
            spaceBetween: 10,
            navigation: navigation && navigation.nextEl && navigation.prevEl ? navigation : undefined,
            thumbs: thumbsInstance ? { swiper: thumbsInstance } : undefined,
        });

        return { main: mainInstance, thumbs: thumbsInstance };
    },
    bindLightbox(selector) {
        if (typeof Fancybox === 'undefined') {
            console.warn('Fancybox bulunamadı');
            return;
        }

        Fancybox.unbind(selector);
        Fancybox.bind(selector, {
            dragToClose: true,
            Thumbs: { autoStart: false },
            Toolbar: {
                display: [
                    { id: 'zoom', position: 'center' },
                    { id: 'close', position: 'right' },
                ],
            },
        });
    },
};

async function bootstrapApp() {
    try {
        const api = new ShopifyStorefrontAPI();
        const cart = new CartManager(api);
        await cart.init();
        const productPage = new ProductPage(cart, api, AppHooks);
        await productPage.init();
    } catch (error) {
        console.error('Uygulama başlatılırken hata oluştu:', error);
    }
}

document.addEventListener('DOMContentLoaded', bootstrapApp);
