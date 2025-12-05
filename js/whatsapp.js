/**
 * WhatsApp Floating Widget
 * Configuration via data-whatsapp-* attributes on html element
 * Default phone: +90 212 555 0123
 */

document.addEventListener('DOMContentLoaded', function() {
  initializeWhatsAppWidget();
});

function initializeWhatsAppWidget() {
  const htmlElement = document.documentElement;
  const phone = htmlElement.getAttribute('data-whatsapp-phone') || getWhatsAppConfig('phone') || '+905551234567';
  const message = htmlElement.getAttribute('data-whatsapp-message') || getWhatsAppConfig('message') || 'Merhaba, size nasıl yardımcı olabilirim?';
  const position = htmlElement.getAttribute('data-whatsapp-position') || 'bottom-right';
  const enabled = htmlElement.getAttribute('data-whatsapp-enabled') !== 'false';

  if (!enabled) {
    return;
  }

  createWhatsAppWidget(phone, message, position);
}

function createWhatsAppWidget(phone, message, position) {
  // Create widget container
  const widget = document.createElement('div');
  widget.id = 'whatsapp-widget';
  widget.style.cssText = `
    position: fixed;
    ${position.includes('bottom') ? 'bottom' : 'top'}: 20px;
    ${position.includes('right') ? 'right' : 'left'}: 20px;
    z-index: 999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  `;

  // Create button
  const button = document.createElement('button');
  button.id = 'whatsapp-button';
  button.setAttribute('aria-label', 'WhatsApp ile iletişime geçin');
  button.innerHTML = '💬';
  button.style.cssText = `
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background-color: #25D366;
    border: none;
    color: white;
    font-size: 28px;
    cursor: pointer;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    padding: 0;
  `;

  button.addEventListener('mouseover', function() {
    this.style.transform = 'scale(1.1)';
    this.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.35)';
  });

  button.addEventListener('mouseout', function() {
    this.style.transform = 'scale(1)';
    this.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.25)';
  });

  button.addEventListener('click', function() {
    openWhatsApp(phone, message);
  });

  widget.appendChild(button);

  // Create tooltip
  const tooltip = document.createElement('div');
  tooltip.id = 'whatsapp-tooltip';
  tooltip.textContent = 'WhatsApp ile yazın';
  tooltip.style.cssText = `
    position: absolute;
    ${position.includes('right') ? 'right' : 'left'}: 70px;
    top: 50%;
    transform: translateY(-50%);
    background-color: #25D366;
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  `;

  widget.appendChild(tooltip);

  button.addEventListener('mouseover', function() {
    tooltip.style.opacity = '1';
  });

  button.addEventListener('mouseout', function() {
    tooltip.style.opacity = '0';
  });

  // Append to body
  document.body.appendChild(widget);
}

function openWhatsApp(phone, message) {
  const cleanPhone = phone.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  window.open(url, '_blank');
}

function getWhatsAppConfig(key) {
  if (window.gaziogluConfig && window.gaziogluConfig.whatsapp && window.gaziogluConfig.whatsapp[key]) {
    return window.gaziogluConfig.whatsapp[key];
  }
  return null;
}
