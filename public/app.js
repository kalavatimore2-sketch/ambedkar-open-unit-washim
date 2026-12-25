/**
 * Public Registration & Navigation Controller (public/index.html)
 * Handles tab switching, client-side validation, language updates,
 * and POST /api/applications submission.
 */
(function () {
  // ---- 1. Initialization & DOM References ----
  const i18n = window.WsmI18n;
  i18n.initSwitcher();

  const sections = document.querySelectorAll('main section');
  const navButtons = document.querySelectorAll('nav button[data-tab]');
  const regForm = document.getElementById('regForm');
  const formError = document.getElementById('formError');
  const submitBtn = document.getElementById('submitBtn');
  const appRefBadge = document.getElementById('appRefBadge');

  let lastRefId = null;
  let lastErrorKey = null;
  let lastCustomError = '';

  function showTab(id) {
    sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
    navButtons.forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderRefBadge() {
    if (lastRefId) {
      appRefBadge.textContent = `${i18n.t('thankRefPrefix')} #${lastRefId}`;
      appRefBadge.classList.remove('hidden');
    } else {
      appRefBadge.classList.add('hidden');
    }
  }

  function showErrorKey(key) {
    lastErrorKey = key;
    lastCustomError = '';
    formError.textContent = i18n.t(key);
    formError.classList.remove('hidden');
  }

  function showErrorMessage(msg) {
    lastErrorKey = null;
    lastCustomError = msg;
    formError.textContent = msg;
    formError.classList.remove('hidden');
  }

  function clearError() {
    lastErrorKey = null;
    lastCustomError = '';
    formError.textContent = '';
    formError.classList.add('hidden');
  }

  i18n.onChange(() => {
    renderRefBadge();
    if (lastErrorKey) {
      formError.textContent = i18n.t(lastErrorKey);
    } else if (lastCustomError) {
      formError.textContent = lastCustomError;
    }
  });

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      clearError();
      showTab(btn.dataset.tab);
    });
  });

  document.getElementById('goRegisterBtn').addEventListener('click', () => showTab('register'));
  document.getElementById('backHomeBtn').addEventListener('click', () => showTab('home'));
  document.getElementById('thankHomeBtn').addEventListener('click', () => showTab('home'));
  document.getElementById('thankNewBtn').addEventListener('click', () => {
    clearError();
    showTab('register');
  });

  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const fd = new FormData(regForm);
    const name = String(fd.get('name') || '').trim();
    const phone = String(fd.get('phone') || '').replace(/\D/g, '');
    const agegroup = String(fd.get('agegroup') || '').trim();
    const place = String(fd.get('place') || '').trim();
    const interest = String(fd.get('interest') || '').trim();
    const training = String(fd.get('training') || 'नाही').trim();
    const note = String(fd.get('note') || '').trim();
    const consent = document.getElementById('consentCheck').checked;

    if (name.length < 2) {
      showErrorKey('errName');
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      showErrorKey('errPhone');
      return;
    }
    if (!agegroup) {
      showErrorKey('errAgegroup');
      return;
    }
    if (!interest) {
      showErrorKey('errInterest');
      return;
    }
    if (!consent) {
      showErrorKey('errConsent');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = i18n.t('submittingBtn');

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          agegroup,
          place,
          interest,
          training,
          note,
          consent
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        if (data.error) {
          showErrorMessage(data.error);
        } else {
          showErrorKey('errSubmitFail');
        }
        return;
      }

      regForm.reset();
      lastRefId = data.application && data.application.id ? data.application.id : null;
      renderRefBadge();
      showTab('thankyou');
    } catch {
      showErrorKey('errNetwork');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = i18n.t('submitBtn');
    }
  });
})();
