# Aydınlatma Kapımda

Dinamik Shopify Storefront entegrasyonuna sahip statik bir vitrindir. Ana sayfa, koleksiyon ve arama deneyimleri Storefront GraphQL API'sinden gelen canlı verilerle beslenir. Tüm yapılandırmalar `.env` + `config.sample.json` üzerinden yönetilir; böylece hassas anahtarlar depo dışında tutulur.

## Özellikler

- **Shopify Storefront GraphQL**: Ürünler, koleksiyonlar, öneriler ve arama sonuçları Shopify'dan çekilir.
- **Yerel önbellek**: Tüm GraphQL yanıtları 15 dakika boyunca `localStorage`'da saklanır; filtre anahtarları cache anahtarlarına eklendiği için kombinasyon değiştiğinde otomatik olarak tazelenir.
- **Ana sayfa vitrinleri**: `featured` ve `fırsat` koleksiyonları için fiyat, indirim rozeti, stok durumu ve geri sayım bileşenleri.
- **Koleksiyon sayfası**: Marka, fiyat ve metafield (ör. `custom.spec_*`) tabanlı filtreler, sıralama seçenekleri ve sayfalama.
- **Canlı arama**: jQuery UI Autocomplete ile ürün ve koleksiyon önerileri, metin vurgulama, stok göstergesi ve "tüm sonuçları gör" bağlantısı.

## Kurulum

```bash
npm install
cp .env.example .env
# .env dosyasındaki değerleri doldurun
npm run build:config
```

Bu adımlar `config.sample.json`'u temel alarak gizli bilgileri `.env` içinden okuyup kök dizinde *commit edilmeyen* `config.json` dosyasını üretir.

### Gerekli çevre değişkenleri

| Değişken | Açıklama |
| --- | --- |
| `SHOPIFY_STOREFRONT_DOMAIN` | Storefront API domain'i (`your-shop.myshopify.com`). |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Storefront erişim anahtarı. |

### `config.sample.json`

- `homepageCollections`: Ana sayfadaki grid hedefleri ve Shopify handle'ları.
- `collectionPageSize`, `maxCollectionProducts`, `searchSuggestionLimit`: İstemci davranışını kontrol eden varsayılanlar.
- `metafieldFilterNamespace`: Koleksiyon filtrelerinde okunacak metafield namespace'i.

Bu dosyayı ihtiyaçlarınıza göre düzenleyin; `npm run build:config` çalıştığında aynı yapı `config.json`'a yansıtılır.

## Proje yapısı

```
├── css/styles.css           # Temel stiller
├── js/config.js             # config.json + data attribute okuyucu
├── js/api/shopifyClient.js  # GraphQL istemcisi + önbellek
├── js/product.js            # Ana sayfa koleksiyon render'ı
├── js/collection.js         # Koleksiyon filtreleme/sıralama/paginasyon
├── js/search.js             # jQuery UI Autocomplete entegrasyonu
├── config.sample.json       # .env’den beslenen örnek yapılandırma
├── scripts/generate-config.js
├── index.html
└── collection.html
```

## Geliştirme ipuçları

- Yerel sunucu üzerinde çalışmak için `npx serve` veya tercih ettiğiniz statik sunucuyu kullanabilirsiniz.
- `config.json` git'e alınmaz; yayın öncesi mutlaka `npm run build:config` çalıştırın.
- Yeni metafield tabanlı filtreler eklerken `metafieldFilterNamespace` ve anahtar isimlendirmelerini güncelleyin.
- Arama bileşeni jQuery UI Autocomplete'e dayanır; farklı bir çözüm kullanmak isterseniz `js/search.js` içinde abstract edilmiştir.
