const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[char]));
const cash = value => 'K' + Number(value || 0).toLocaleString('en-ZM', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    location.href = 'admin-login.html';
    throw new Error('Please sign in again.');
  }
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

async function products() {
  const items = await api('/api/admin/products');
  $('#adminProducts').innerHTML = items.map(product => `
    <article class="admin-row">
      <img src="${esc(product.image_url)}" alt="">
      <div>
        <h3>${esc(product.name)}</h3>
        <p>${esc(product.category)} · ${cash(product.price)} · ${product.stock_quantity || 0} in stock · ${product.active ? 'Visible' : 'Hidden'}</p>
      </div>
      <div class="row-actions">
        <button data-edit="${esc(product.id)}">Edit</button>
        <button data-del="${esc(product.id)}">Delete</button>
      </div>
    </article>`).join('') || 'No products yet.';
}

async function admins() {
  const accounts = await api('/api/admin/admins');
  $('#adminAccounts').innerHTML = accounts.map(account => `
    <article class="admin-row">
      <div class="admin-initial" aria-hidden="true">A</div>
      <div><h3>${esc(account.email)}</h3><p>Administrator · Added ${new Date(account.created_at).toLocaleDateString()}</p></div>
    </article>`).join('') || 'No administrators found.';
}

async function staffAccounts() {
  const accounts = await api('/api/admin/staff');
  $('#staffAccounts').innerHTML = accounts.map(account => `
    <article class="admin-row">
      <div class="admin-initial" aria-hidden="true">S</div>
      <div><h3>${esc(account.email)}</h3><p>${esc(account.status)} · Requested ${new Date(account.created_at).toLocaleDateString()}</p></div>
      ${account.status === 'pending' ? `<div class="row-actions"><button data-staff-action="active" data-staff-id="${esc(account.id)}">Approve</button><button data-staff-action="rejected" data-staff-id="${esc(account.id)}">Reject</button></div>` : ''}
    </article>`).join('') || 'No staff accounts yet.';
}

async function orders() {
  const items = await api('/api/admin/orders');
  const completed = items.filter(order => order.status === 'completed');
  $('#salesOrders').textContent = items.length;
  $('#salesTotal').textContent = cash(completed.reduce((sum, order) => sum + Number(order.total || 0), 0));
  $('#pendingOrders').textContent = items.filter(order => ['pending', 'processing'].includes(order.status)).length;
  $('#adminOrders').innerHTML = items.map(order => `
    <article class="admin-row">
      <div>
        <h3>Order #${esc(order.id)} · ${esc(order.customer_name)}</h3>
        <p>${esc(order.phone)} · ${cash(order.total)} · ${new Date(order.created_at).toLocaleString()}</p>
        <p>${esc(JSON.stringify(order.items))}</p>
        <p>${esc(order.status)} / ${esc(order.payment_status)}</p>
      </div>
      <div class="row-actions">
        <select data-st="${esc(order.id)}">
          <option value="">Status</option><option>pending</option><option>processing</option><option>completed</option><option>cancelled</option>
        </select>
        <select data-pay="${esc(order.id)}">
          <option value="">Payment</option><option>unverified</option><option>paid</option><option>failed</option>
        </select>
        <button data-up="${esc(order.id)}">Update</button>
      </div>
    </article>`).join('') || 'No orders yet.';
}

async function submitAccountForm(form, endpoint, messageSelector, successMessage, refresh) {
  const message = $(messageSelector);
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const confirmation = form.elements.passwordConfirm.value;
  message.textContent = '';
  if (password !== confirmation) {
    message.textContent = 'Passwords do not match.';
    return;
  }
  if (new TextEncoder().encode(password).length > 72) {
    message.textContent = 'Password is too long. Use no more than 72 UTF-8 bytes.';
    return;
  }
  try {
    await api(endpoint, { method: 'POST', body: JSON.stringify({ email, password }) });
    form.reset();
    message.textContent = successMessage;
    await refresh();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function init() {
  try {
    const user = await api('/api/admin/session');
    const isAdmin = user.role === 'admin';
    $('#dashboardDescription').textContent = isAdmin
      ? 'Manage products, stock, orders, staff, and administrator accounts.'
      : 'Manage products, stock, and orders.';
    document.querySelector('[data-tab="adminsTab"]').hidden = !isAdmin;
    document.querySelector('[data-tab="staffTab"]').hidden = !isAdmin;
    const tasks = [products(), orders()];
    if (isAdmin) tasks.push(admins(), staffAccounts());
    await Promise.all(tasks);
  } catch (error) {
    if (!location.href.includes('admin-login')) alert(error.message);
  }
}

$('#logoutButton').onclick = async () => {
  await fetch('/api/admin/login', { method: 'DELETE', credentials: 'same-origin' });
  location.href = 'admin-login.html';
};

document.querySelectorAll('.admin-tab').forEach(button => {
  button.onclick = () => {
    document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.toggle('active', tab === button));
    document.querySelectorAll('.admin-panel').forEach(panel => {
      panel.hidden = panel.id !== button.dataset.tab;
    });
  };
});

$('#refreshOrders').onclick = orders;
$('#newProductButton').onclick = () => {
  $('#productForm').reset();
  $('#productForm').elements.id.value = '';
  $('#productForm').hidden = false;
};
$('#cancelProduct').onclick = () => { $('#productForm').hidden = true; };

$('#productForm').onsubmit = async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const id = form.get('id');
  const image = form.get('image_file');
  let imageUrl = String(form.get('image_url') || '');
  try {
    if (image instanceof File && image.size) {
      const upload = new FormData();
      upload.append('image', image);
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'same-origin',
        body: upload
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Image upload failed.');
      imageUrl = data.image_url;
    }
    if (!imageUrl) throw new Error('Add an image path or upload an image.');
    const product = {
      name: form.get('name'),
      category: form.get('category'),
      price: Number(form.get('price')),
      stock_quantity: Number(form.get('stock_quantity') || 0),
      image_url: imageUrl,
      description: form.get('description'),
      active: form.get('active') === 'on'
    };
    await api(id ? `/api/admin/products/${id}` : '/api/admin/products', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(product)
    });
    $('#productForm').hidden = true;
    await products();
  } catch (error) {
    $('#productMessage').textContent = error.message;
  }
};

$('#adminForm').onsubmit = event => {
  event.preventDefault();
  return submitAccountForm(event.currentTarget, '/api/admin/admins', '#adminMessage', 'Administrator added successfully.', admins);
};
$('#staffForm').onsubmit = event => {
  event.preventDefault();
  return submitAccountForm(event.currentTarget, '/api/admin/staff', '#staffMessage', 'Staff account created successfully.', staffAccounts);
};

document.addEventListener('click', async event => {
  try {
    const edit = event.target.closest('[data-edit]');
    const remove = event.target.closest('[data-del]');
    const update = event.target.closest('[data-up]');
    const staffAction = event.target.closest('[data-staff-action]');
    if (edit) {
      const product = (await api('/api/admin/products')).find(item => item.id == edit.dataset.edit);
      if (!product) throw new Error('Product no longer exists.');
      const form = $('#productForm');
      form.hidden = false;
      Object.entries(product).forEach(([key, value]) => {
        if (!form.elements[key]) return;
        if (form.elements[key].type === 'checkbox') form.elements[key].checked = Boolean(value);
        else form.elements[key].value = value;
      });
    }
    if (remove && confirm('Delete product?')) {
      await api(`/api/admin/products/${remove.dataset.del}`, { method: 'DELETE' });
      await products();
    }
    if (update) {
      const id = update.dataset.up;
      await api(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: $(`[data-st="${id}"]`).value || undefined,
          payment_status: $(`[data-pay="${id}"]`).value || undefined
        })
      });
      await orders();
    }
    if (staffAction) {
      const action = staffAction.dataset.staffAction;
      if (action === 'rejected' && !confirm('Reject this staff access request?')) return;
      await api(`/api/admin/staff/${staffAction.dataset.staffId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: action })
      });
      await staffAccounts();
    }
  } catch (error) {
    alert(error.message);
  }
});

init();
