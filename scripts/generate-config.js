require('dotenv').config();
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'config.sample.json');
const outputPath = path.join(__dirname, '..', 'config.json');

const sampleConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const config = {
  ...sampleConfig,
  shopifyStorefrontDomain: process.env.SHOPIFY_STOREFRONT_DOMAIN || sampleConfig.shopifyStorefrontDomain,
  shopifyStorefrontAccessToken: process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || sampleConfig.shopifyStorefrontAccessToken
};

fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));
console.log('✓ config.json generated successfully from .env and config.sample.json');
