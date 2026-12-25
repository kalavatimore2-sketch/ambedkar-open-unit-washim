/**
 * Management Portal Controller (public/unit-console-84wsm.html)
 * Handles login/logout, multi-tab sync, filtering, table rendering,
 * inline status updates, edit modal, deletion, and CSV export.
 */
(function () {
  // ---- 1. Initialization & DOM References ----
  const i18n = window.WsmI18n;
  i18n.initSwitcher();

  const loginGate = document.getElementById('loginGate');
  const dashboardView = document.getElementById('dashboardView');
  const logoutBtn = document.getElementById('logoutBtn');

  const loginForm = document.getElementById('loginForm');
  const loginUsername = document.getElementById('loginUsername');
  const loginPassword = document.getElementById('loginPassword');
  const togglePwBtn = document.getElementById('togglePwBtn');
  const loginError = document.getElementById('loginError');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');

  const adminUserLabel = document.getElementById('adminUserLabel');
  const storageBadge = document.getElementById('storageBadge');
  const totalCount = document.getElementById('totalCount');
  const approvedCount = document.getElementById('approvedCount');
  const pendingCount = document.getElementById('pendingCount');
  const rejectedCount = document.getElementById('rejectedCount');

  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const rowsBody = document.getElementById('rowsBody');
  const dashMessage = document.getElementById('dashMessage');
  const dashError = document.getElementById('dashError');

  const editModal = document.getElementById('editModal');
  const editForm = document.getElementById('editForm');
  const editError = document.getElementById('editError');
  const saveEditBtn = document.getElementById('saveEditBtn');

  let allApplications = [];
  let currentStorage = null;
  let isAuthenticated = false;

  // Optional multi-tab sync (gracefully ignored if browser does not support BroadcastChannel)
  const channel =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('wsm_unit_portal_sync') : null;

  if (channel) {
    channel.addEventListener('message', (ev) => {
      if (!ev || !ev.data) return;
      if (ev.data.type === 'LOGOUT') {
        allApplications = [];
        showAuthState(false);
      } else if (ev.data.type === 'REFRESH' && isAuthenticated) {
        loadApplications();
      }
    });
  }

  function showAuthState(authenticated, username, storage) {
    isAuthenticated = Boolean(authenticated);
    loginGate.classList.toggle('hidden', authenticated);
    dashboardView.classList.toggle('hidden', !authenticated);
    logoutBtn.classList.toggle('hidden', !authenticated);

    if (authenticated) {
      adminUserLabel.textContent = username || 'Unit';
      if (storage) {
        currentStorage = storage;
      }
      updateStorageBadge(currentStorage);
    }
  }

  function updateStorageBadge(storage) {
    if (!storage) return;
    currentStorage = storage;
    if (storage.driver === 'postgresql') {
      storageBadge.textContent = i18n.t('storagePg');
    } else if (storage.driver === 'local-json') {
      storageBadge.textContent = i18n.t('storageLocal');
    } else {
      storageBadge.textContent = i18n.t('storageMissing');
    }
    storageBadge.classList.toggle('warn', !storage.persistent);
  }

  function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.classList.remove('hidden');
  }

  function clearLoginError() {
    loginError.textContent = '';
    loginError.classList.add('hidden');
  }

  function showDashStatus(msg, isError = false) {
    dashMessage.classList.add('hidden');
    dashError.classList.add('hidden');
    if (!msg) return;
    const target = isError ? dashError : dashMessage;
    target.textContent = msg;
    target.classList.remove('hidden');
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const locale = i18n.getLang() === 'en' ? 'en-IN' : i18n.getLang() === 'hi' ? 'hi-IN' : 'mr-IN';
    try {
      return new Date(iso).toLocaleString(locale, {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch {
      return iso;
    }
  }

  function statusClass(status) {
    if (status === 'मंजूर') return 'pill approved';
    if (status === 'नाकारले') return 'pill rejected';
    return 'pill';
  }

  function renderStats() {
    totalCount.textContent = allApplications.length;
    approvedCount.textContent = allApplications.filter((x) => x.status === 'मंजूर').length;
    pendingCount.textContent = allApplications.filter((x) => x.status === 'प्रलंबित').length;
    rejectedCount.textContent = allApplications.filter((x) => x.status === 'नाकारले').length;
  }

  function getFilteredApplications() {
    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;
    return allApplications.filter((item) => {
      if (st && item.status !== st) return false;
      if (!q) return true;
      const hay = `${item.id} ${item.name} ${item.phone} ${item.place} ${item.interest} ${item.note}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderTable() {
    renderStats();
    const filtered = getFilteredApplications();
    rowsBody.innerHTML = '';

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 10;
      td.textContent = allApplications.length === 0 ? i18n.t('emptyRows') : i18n.t('noFilterRows');
      tr.appendChild(td);
      rowsBody.appendChild(tr);
      return;
    }

    for (const item of filtered) {
      const tr = document.createElement('tr');

      const cells = [
        `#${item.id}`,
        item.name,
        item.phone,
        i18n.tValue(item.agegroup),
        item.place || '-',
        i18n.tValue(item.interest),
        i18n.tValue(item.training || 'नाही'),
        formatDate(item.createdAt)
      ];

      for (const val of cells) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.appendChild(td);
      }

      const nameTd = tr.children[1];
      if (item.note) {
        const noteEl = document.createElement('div');
        noteEl.className = 'small';
        noteEl.style.marginTop = '4px';
        noteEl.textContent = `${i18n.t('notePrefix')} ${item.note}`;
        nameTd.appendChild(noteEl);
      }

      const statusTd = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = statusClass(item.status);
      pill.textContent = i18n.tValue(item.status);
      statusTd.appendChild(pill);
      tr.appendChild(statusTd);

      const actionTd = document.createElement('td');
      const wrap = document.createElement('div');
      wrap.className = 'row-actions';

      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.className = 'secondary';
      approveBtn.textContent = i18n.t('actApprove');
      approveBtn.addEventListener('click', () => quickStatus(item.id, 'मंजूर'));

      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className = 'danger';
      rejectBtn.textContent = i18n.t('actReject');
      rejectBtn.addEventListener('click', () => quickStatus(item.id, 'नाकारले'));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'secondary';
      editBtn.textContent = i18n.t('actEdit');
      editBtn.addEventListener('click', () => openEditModal(item));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'danger';
      deleteBtn.textContent = i18n.t('actDelete');
      deleteBtn.addEventListener('click', () => deleteOne(item));

      wrap.append(approveBtn, rejectBtn, editBtn, deleteBtn);
      actionTd.appendChild(wrap);
      tr.appendChild(actionTd);

      rowsBody.appendChild(tr);
    }
  }

  i18n.onChange(() => {
    const isPw = loginPassword.type === 'password';
    togglePwBtn.textContent = isPw ? i18n.t('showPw') : i18n.t('hidePw');
    if (currentStorage) updateStorageBadge(currentStorage);
    if (isAuthenticated) renderTable();
  });

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      showAuthState(false);
      throw new Error('SESSION_EXPIRED');
    }
    return { res, data };
  }

  async function loadApplications() {
    showDashStatus('');
    try {
      const { res, data } = await apiFetch('/api/admin/applications');
      if (!res.ok || !data.ok) {
        showDashStatus(data.error || i18n.t('errLoadData'), true);
        return;
      }
      allApplications = Array.isArray(data.applications) ? data.applications : [];
      updateStorageBadge(data.storage);
      renderTable();
    } catch (err) {
      if (err.message !== 'SESSION_EXPIRED') {
        showDashStatus(i18n.t('errServerConn'), true);
      }
    }
  }

  async function quickStatus(id, status) {
    showDashStatus('');
    try {
      const { res, data } = await apiFetch('/api/admin/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      if (!res.ok || !data.ok) {
        showDashStatus(data.error || i18n.t('errGeneric'), true);
        return;
      }
      allApplications = allApplications.map((x) => (x.id === id ? data.application : x));
      renderTable();
      showDashStatus(i18n.t('msgStatusUpdated', { id, status: i18n.tValue(status) }));
      if (channel) channel.postMessage({ type: 'REFRESH' });
    } catch (err) {
      if (err.message !== 'SESSION_EXPIRED') {
        showDashStatus(i18n.t('errGeneric'), true);
      }
    }
  }

  async function deleteOne(item) {
    if (!confirm(i18n.t('confirmDeleteOne', { id: item.id, name: item.name }))) return;
    showDashStatus('');
    try {
      const { res, data } = await apiFetch('/api/admin/applications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id })
      });
      if (!res.ok || !data.ok) {
        showDashStatus(data.error || i18n.t('errGeneric'), true);
        return;
      }
      allApplications = allApplications.filter((x) => x.id !== item.id);
      renderTable();
      showDashStatus(i18n.t('msgDeleted', { id: item.id }));
      if (channel) channel.postMessage({ type: 'REFRESH' });
    } catch (err) {
      if (err.message !== 'SESSION_EXPIRED') {
        showDashStatus(i18n.t('errGeneric'), true);
      }
    }
  }

  function openEditModal(item) {
    document.getElementById('editId').value = item.id;
    document.getElementById('editName').value = item.name || '';
    document.getElementById('editPhone').value = item.phone || '';
    document.getElementById('editAgegroup').value = item.agegroup || '१८ वर्षे किंवा अधिक';
    document.getElementById('editPlace').value = item.place || '';
    document.getElementById('editInterest').value = item.interest || 'स्वयंसेवक';
    document.getElementById('editTraining').value = item.training || 'नाही';
    document.getElementById('editStatus').value = item.status || 'प्रलंबित';
    document.getElementById('editNote').value = item.note || '';
    editError.classList.add('hidden');
    editModal.classList.remove('hidden');
  }

  function closeEditModal() {
    editModal.classList.add('hidden');
  }

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    editError.classList.add('hidden');

    const id = Number(document.getElementById('editId').value);
    const payload = {
      id,
      name: document.getElementById('editName').value.trim(),
      phone: document.getElementById('editPhone').value.replace(/\D/g, ''),
      agegroup: document.getElementById('editAgegroup').value,
      place: document.getElementById('editPlace').value.trim(),
      interest: document.getElementById('editInterest').value,
      training: document.getElementById('editTraining').value,
      status: document.getElementById('editStatus').value,
      note: document.getElementById('editNote').value.trim()
    };

    saveEditBtn.disabled = true;
    try {
      const { res, data } = await apiFetch('/api/admin/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok || !data.ok) {
        editError.textContent = data.error || i18n.t('errGeneric');
        editError.classList.remove('hidden');
        return;
      }
      allApplications = allApplications.map((x) => (x.id === id ? data.application : x));
      renderTable();
      closeEditModal();
      showDashStatus(i18n.t('msgUpdated', { id }));
      if (channel) channel.postMessage({ type: 'REFRESH' });
    } catch (err) {
      if (err.message !== 'SESSION_EXPIRED') {
        editError.textContent = i18n.t('errGeneric');
        editError.classList.remove('hidden');
      }
    } finally {
      saveEditBtn.disabled = false;
    }
  });

  document.getElementById('cancelEditBtn').addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });

  togglePwBtn.addEventListener('click', () => {
    const isPw = loginPassword.type === 'password';
    loginPassword.type = isPw ? 'text' : 'password';
    togglePwBtn.textContent = isPw ? i18n.t('hidePw') : i18n.t('showPw');
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearLoginError();

    const username = loginUsername.value.trim();
    const password = loginPassword.value;
    if (!username || !password) {
      showLoginError(i18n.t('errLoginEmpty'));
      return;
    }

    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = i18n.t('loggingInBtn');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showLoginError(data.error || i18n.t('errLoginFail'));
        return;
      }
      loginForm.reset();
      showAuthState(true, data.username);
      await loadApplications();
      if (channel) channel.postMessage({ type: 'REFRESH' });
    } catch {
      showLoginError(i18n.t('errServerConn'));
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = i18n.t('loginBtn');
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    allApplications = [];
    showAuthState(false);
    if (channel) channel.postMessage({ type: 'LOGOUT' });
  });

  document.getElementById('refreshBtn').addEventListener('click', loadApplications);

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const headers = [
      i18n.t('thId'),
      i18n.t('thName'),
      i18n.t('thPhone'),
      i18n.t('thAge'),
      i18n.t('thPlace'),
      i18n.t('thInterest'),
      i18n.t('thTraining'),
      i18n.t('lblEditNote'),
      i18n.t('thStatus'),
      i18n.t('thDate')
    ];
    const rows = allApplications.map((x) => [
      x.id,
      x.name,
      x.phone,
      i18n.tValue(x.agegroup),
      x.place,
      i18n.tValue(x.interest),
      i18n.tValue(x.training),
      x.note,
      i18n.tValue(x.status),
      formatDate(x.createdAt)
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((v) => '"' + String(v ?? '').split('"').join('""') + '"').join(','))
      .join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'open-unit-washim-members.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('clearAllBtn').addEventListener('click', async () => {
    if (!confirm(i18n.t('confirmClearAll'))) {
      return;
    }
    showDashStatus('');
    try {
      const { res, data } = await apiFetch('/api/admin/applications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearAll: true, confirm: 'CLEAR_ALL' })
      });
      if (!res.ok || !data.ok) {
        showDashStatus(data.error || i18n.t('errGeneric'), true);
        return;
      }
      allApplications = [];
      renderTable();
      showDashStatus(i18n.t('msgClearedAll'));
      if (channel) channel.postMessage({ type: 'REFRESH' });
    } catch (err) {
      if (err.message !== 'SESSION_EXPIRED') {
        showDashStatus(i18n.t('errGeneric'), true);
      }
    }
  });

  searchInput.addEventListener('input', renderTable);
  statusFilter.addEventListener('change', renderTable);

  async function init() {
    try {
      const res = await fetch('/api/admin/session', { credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (data.authenticated) {
        showAuthState(true, data.username, data.storage);
        await loadApplications();
      } else {
        showAuthState(false);
      }
    } catch {
      showAuthState(false);
    }
  }

  init();
})();
