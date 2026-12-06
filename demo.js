
import { sections, allFields, labelFor } from './fields.js';
import { translations } from './i18n.js';

const $ = id => document.getElementById(id);

let lang = 'en';
let record = null;
let requests = [];
let phone = '';

const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

const t = key => translations[lang]?.[key] || key;

const views = [
  'loginView',
  'applicationView',
  'dashboardView',
  'adminView',
  'setupView'
];

function show(viewId) {
  views.forEach(id => {
    const element = $(id);
    if (element) element.hidden = id !== viewId;
  });

  if ($('notice')) $('notice').hidden = true;
}

function notice(message) {
  const element = $('notice');
  if (!element) {
    console.info(message);
    return;
  }

  element.textContent = message;
  element.hidden = false;
}

function renderFields() {
  const form = $('applicationForm');
  const container = $('formFields');

  if (!form || !container) return;

  const previous = Object.fromEntries(
    new FormData(form).entries()
  );

  container.innerHTML = sections.map(section => `
    <div class="form-section">
      <h3>${esc(lang === 'kn' ? section.kn : section.en)}</h3>
      <div class="fields-grid">
        ${section.fields
          .filter(field => field[3] !== 'disabled')
          .map(([key, en, kn, type, required]) => `
            <div class="field ${type === 'textarea' ? 'full-span' : ''}">
              <label for="f_${esc(key)}">
                ${esc(lang === 'kn' ? kn : en)}
                ${required ? ' *' : ''}
                <small>${esc(lang === 'kn' ? en : kn)}</small>
              </label>

              ${key === 'mobile'
                ? `<input id="f_mobile" name="mobile"
                    readonly value="${esc(phone)}">`
                : type === 'textarea'
                ? `<textarea id="f_${esc(key)}" name="${esc(key)}"
                    rows="3" maxlength="1000"
                    ${required ? 'required' : ''}></textarea>`
                : type === 'select'
                ? `<select id="f_${esc(key)}" name="${esc(key)}"
                    ${required ? 'required' : ''}>
                    <option value="">—</option>
                    <option value="Yes">Yes / ಹೌದು</option>
                    <option value="No">No / ಇಲ್ಲ</option>
                   </select>`
                : `<input id="f_${esc(key)}" name="${esc(key)}"
                    type="${esc(type)}"
                    ${required ? 'required' : ''}
                    ${type === 'number' ? 'min="0" max="130"' : ''}>`
              }
            </div>
          `).join('')}
      </div>
    </div>
  `).join('');

  Object.entries(previous).forEach(([key, value]) => {
    const element = form.elements.namedItem(key);
    if (element && key !== 'mobile' && 'value' in element) {
      element.value = value;
    }
  });
}

function renderDashboard() {
  if (!record) return;

  const data = record.data;

  if ($('dashboardTitle')) {
    $('dashboardTitle').textContent =
      [data.firstName, data.surname].filter(Boolean).join(' ') ||
      'Demo Applicant';
  }

  if ($('dashboardSub')) {
    $('dashboardSub').textContent = 'DEMO-001 · ' + phone;
  }

  if ($('applicationDetails')) {
    $('applicationDetails').innerHTML = `
      <p><span class="status">DEMO ONLY</span></p>
      <div class="detail-grid">
        ${allFields
          .filter(field => field[3] !== 'disabled')
          .map(field => `
            <div class="detail">
              <div class="key">${esc(labelFor(field[0], lang))}</div>
              <div class="val">${esc(data[field[0]] || '—')}</div>
            </div>
          `).join('')}
      </div>
    `;
  }

  if ($('correctionField')) {
    $('correctionField').innerHTML = allFields
      .filter(field =>
        field[3] !== 'disabled' && field[0] !== 'mobile'
      )
      .map(field => `
        <option value="${esc(field[0])}">
          ${esc(labelFor(field[0], lang))}
        </option>
      `).join('');
  }

  if ($('myCorrections')) {
    $('myCorrections').innerHTML = requests.length
      ? requests.map(request => `
          <div class="request">
            <b>${esc(labelFor(request.field, lang))}</b>
            — Pending (demo)
            <p>${esc(request.value)}</p>
            <small>${esc(request.reason)}</small>
          </div>
        `).join('')
      : '<p>No requests yet / ಇನ್ನೂ ವಿನಂತಿಗಳಿಲ್ಲ</p>';
  }
}

function translate() {
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });

  if ($('languageButton')) {
    $('languageButton').textContent =
      lang === 'en' ? 'ಕನ್ನಡ' : 'English';
  }

  renderFields();
  renderDashboard();
}

function initializeDemo() {
  // Update footer year safely.
  if ($('year')) {
    $('year').textContent = new Date().getFullYear();
  }

  // Hide production-only views.
  if ($('setupView')) $('setupView').hidden = true;
  if ($('adminView')) $('adminView').hidden = true;

  // Add demonstration warning.
  const main = document.querySelector('main');

  if (main && !document.querySelector('.demo-banner')) {
    const banner = document.createElement('div');
    banner.className = 'demo-banner';
    banner.innerHTML = `
      <strong>DEMONSTRATION ONLY / ಪ್ರಾಯೋಗಿಕ ಆವೃತ್ತಿ</strong>
      — No real OTP, no database, and no application is submitted.
      Use fictional information only.
      / ನೈಜ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.
    `;
    main.prepend(banner);
  }

  if ($('loginDesc')) {
    $('loginDesc').textContent =
      'Demo login only — enter a fictional 10-digit number. No SMS is sent.';
  }

  if ($('loginNote')) {
    $('loginNote').textContent =
      'No real identity verification. Demo data stays in this browser tab only.';
  }

  if ($('sendOtp')) {
    $('sendOtp').textContent =
      'Preview portal / ಮಾದರಿ ನೋಡಿ';
    $('sendOtp').type = 'submit';
  }

  // Demo phone login.
  const phoneForm = $('phoneForm');

  if (phoneForm) {
    phoneForm.addEventListener('submit', event => {
      event.preventDefault();

      const input = $('phone');
      if (!input) {
        notice('Phone input is missing from the HTML.');
        return;
      }

      const enteredPhone = input.value.trim();

      if (!/^[6-9]\d{9}$/.test(enteredPhone)) {
        notice('Enter a fictional 10-digit Indian mobile number.');
        return;
      }

      // Demo records are restricted to the phone used in this tab.
      if (record && phone && enteredPhone !== phone) {
        notice(
          'This demo tab already contains another fictional application. Refresh the page to start a new demo.'
        );
        return;
      }

      phone = enteredPhone;

      if (record) {
        show('dashboardView');
        renderDashboard();
      } else {
        renderFields();
        show('applicationView');
      }
    });
  }

  // Demo application submission.
  const applicationForm = $('applicationForm');

  if (applicationForm) {
    applicationForm.addEventListener('submit', event => {
      event.preventDefault();

      if (record) {
        show('dashboardView');
        renderDashboard();
        return;
      }

      if (!applicationForm.reportValidity()) return;

      const data = Object.fromEntries(
        new FormData(applicationForm).entries()
      );

      data.mobile = phone;
      record = { data };

      show('dashboardView');
      renderDashboard();

      notice(
        'Demo application saved in this browser tab only. Nothing was submitted to the temple.'
      );
    });
  }

  // Show or hide correction request panel.
  if ($('requestCorrection')) {
    $('requestCorrection').addEventListener('click', event => {
      event.preventDefault();

      const panel = $('correctionPanel');
      if (panel) panel.hidden = !panel.hidden;
    });
  }

  // Demo correction requests.
  const correctionForm = $('correctionForm');

  if (correctionForm) {
    correctionForm.addEventListener('submit', event => {
      event.preventDefault();

      if (!record) {
        notice('Create a demo application first.');
        return;
      }

      requests.push({
        field: $('correctionField')?.value || '',
        value: $('correctionValue')?.value || '',
        reason: $('correctionReason')?.value || ''
      });

      correctionForm.reset();
      renderDashboard();

      if ($('correctionPanel')) {
        $('correctionPanel').hidden = true;
      }

      notice('Demo correction request added locally.');
    });
  }

  // Logout buttons.
  ['logout1', 'logout2', 'logout3'].forEach(id => {
    const button = $(id);

    if (button) {
      button.addEventListener('click', event => {
        event.preventDefault();
        show('loginView');

        if ($('phone')) $('phone').value = '';
      });
    }
  });

  // Language switching.
  if ($('languageButton')) {
    $('languageButton').addEventListener('click', event => {
      event.preventDefault();

      lang = lang === 'en' ? 'kn' : 'en';
      translate();
    });
  }

  translate();
  show('loginView');

  console.info('SVT voter portal: free demo initialized.');
}

// Initialize after the HTML has loaded.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeDemo);
} else {
  initializeDemo();
}
