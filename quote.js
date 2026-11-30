(() => {
  'use strict';
  const form = document.getElementById('quote-form');
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const fields = {
    year: $('quote-year'), make: $('quote-make'), model: $('quote-model'),
    service: $('quote-service'), condition: $('quote-condition'),
    location: $('quote-location'), otherLocation: $('quote-other-location'),
    notes: $('quote-notes')
  };
  const otherWrap = $('quote-other-location-field');
  const preview = $('quote-preview');
  const status = $('quote-status');
  const copyStatus = $('quote-copy-status');
  const params = new URLSearchParams(window.location.search);
  const presets = { premium: 'Premium Inside & Out', basic: 'Basic Inside & Out', maintenance: 'Monthly Maintenance' };
  if (presets[params.get('service')]) fields.service.value = presets[params.get('service')];

  function updateLocation() {
    const other = fields.location.value === 'Other Oahu area';
    otherWrap.hidden = !other;
    fields.otherLocation.required = other;
    if (!other) fields.otherLocation.value = '';
  }
  function message() {
    const vehicle = [fields.year.value.trim() || '[Year]', fields.make.value.trim() || '[Make]', fields.model.value.trim() || '[Model]'].join(' ');
    const location = fields.location.value === 'Other Oahu area'
      ? (fields.otherLocation.value.trim() || '[Your neighborhood]')
      : (fields.location.value || '[Choose neighborhood]');
    const lines = [
      "Hi Jazz! I'd like a detailing quote.",
      '',
      'Vehicle: ' + vehicle,
      'Service: ' + (fields.service.value || '[Choose a service]'),
      'Condition: ' + (fields.condition.value || '[Choose condition]'),
      'Location: ' + location
    ];
    const notes = fields.notes.value.trim();
    if (notes) lines.push('Notes: ' + notes);
    return lines.join('\n');
  }
  function refresh() {
    updateLocation();
    preview.textContent = message();
    status.textContent = 'Opens your messaging app with your details filled in. You can review them before sending.';
  }
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const year = Number(fields.year.value.trim());
    fields.year.setCustomValidity(/^\d{4}$/.test(fields.year.value.trim()) && year >= 1980 && year <= new Date().getFullYear() + 1 ? '' : 'Enter a valid four-digit vehicle year.');
    if (!form.reportValidity()) return;
    const text = message();
    const url = 'sms:+18083843052?body=' + encodeURIComponent(text);
    status.textContent = 'Your messaging app should open with a draft. Please press Send there to submit your request.';
    window.location.href = url;
  });
  async function copyMessage() {
    if (!form.reportValidity()) {
      copyStatus.textContent = 'Please complete the required fields before copying.';
      return;
    }
    const text = message();
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = 'Message copied. Paste it into your preferred messaging app and send to 808-384-3052.';
    } catch (_) {
      // Select the editable fallback for browsers without Clipboard API support.
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Select and copy the highlighted message, then send to 808-384-3052.';
    }
  }
  $('quote-copy').addEventListener('click', copyMessage);
  fields.year.addEventListener('input', () => fields.year.setCustomValidity(''));
  refresh();
})();
