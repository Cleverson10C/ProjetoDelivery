const DEFAULT_API_URL = window.location.port === '5173' ? 'http://localhost:8000' : window.location.origin;
const savedAPIURL = localStorage.getItem('deliverypro-api');
const integratedFrontend = window.location.pathname.startsWith('/frontend/') && window.location.port !== '5173';
const useSameOrigin = integratedFrontend && ['http://localhost:8000', 'http://127.0.0.1:8000'].includes(savedAPIURL);
const API_URL = (useSameOrigin ? window.location.origin : savedAPIURL || DEFAULT_API_URL).replace(/\/$/, '');
const AUTH_TOKEN_KEY = 'deliverypro-token';
const PAGE_SIZE = 8;

const modules = {
  clientes: {
    title: 'Clientes', singular: 'cliente', path: '/clientes', icon: '♙',
    columns: ['CLIENTE', 'E-MAIL', 'TELEFONE', 'ENDEREÇO', 'CADASTRO'],
    fields: [['nome', 'Nome completo', 'text', true], ['email', 'E-mail', 'email', true], ['telefone', 'Telefone', 'tel', true], ['endereco', 'Endereço', 'textarea', true]],
  },
  produtos: {
    title: 'Produtos', singular: 'produto', path: '/produtos', icon: '▧',
    columns: ['PRODUTO', 'DESCRIÇÃO', 'PREÇO', 'DISPONIBILIDADE', 'CADASTRO'],
    fields: [['nome', 'Nome do produto', 'text', true], ['descricao', 'Descrição', 'textarea', false], ['preco', 'Preço', 'number', true], ['disponivel', 'Disponível para venda', 'checkbox', false]],
  },
  pedidos: { title: 'Pedidos', singular: 'pedido', path: '/pedidos', icon: '▤', columns: ['PEDIDO', 'CLIENTE', 'ITENS', 'VALOR', 'STATUS', 'DATA'], fields: [] },
  entregas: {
    title: 'Entregas', singular: 'entrega', path: '/entregas', icon: '⌁',
    columns: ['ENTREGA', 'PEDIDO', 'ENTREGADOR', 'ENDEREÇO', 'STATUS', 'DATA'],
    fields: [['pedido_id', 'Pedido', 'select', true], ['entregador_id', 'Entregador', 'select', true], ['endereco_entrega', 'Endereço de entrega', 'text', true], ['status', 'Status', 'select', true]],
  },
  entregadores: {
    title: 'Entregadores', singular: 'entregador', path: '/entregadores', icon: '♧',
    columns: ['ENTREGADOR', 'TELEFONE', 'CADASTRO'],
    fields: [['nome', 'Nome completo', 'text', true], ['telefone', 'Telefone', 'tel', true]],
  },
};

const labels = { pendente: 'Pendente', confirmado: 'Confirmado', entregue: 'Entregue', cancelado: 'Cancelado', em_transito: 'Em trânsito', cancelada: 'Cancelada' };
const state = { page: 1, cache: {}, current: 'dashboard', filtered: [] };
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const currency = value => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const formatDate = value => value ? new Date(value).toLocaleDateString('pt-BR') : '—';

function connectionError() {
  if (window.location.protocol === 'file:') {
    return 'Abra o frontend pelo servidor local em http://localhost:5173. Páginas abertas diretamente como arquivo não podem acessar a API.';
  }
  return 'Não foi possível acessar a API. Confirme se ela está ativa em ' + API_URL + ' e se o endereço do frontend está liberado no CORS.';
}

function notify(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  document.querySelector('#toasts').append(toast);
  window.setTimeout(() => toast.remove(), 3500);
}

async function apiRequest(path, options = {}) {
  let response;
  try {
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(connectionError());
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const messages = {
      400: 'Confira os dados. O registro pode já existir ou estar indisponível.',
      401: 'Sua sessão expirou. Entre novamente.',
      404: 'Registro ou relacionamento não encontrado.',
      422: 'Alguns campos precisam ser corrigidos.',
      500: 'A API encontrou um erro interno.',
    };
    const error = new Error(messages[response.status] || 'Não foi possível concluir a operação.');
    error.status = response.status;
    if (response.status === 401) {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
      window.location.replace('login.html');
    }
    throw error;
  }
  return result;
}

async function getCollection(key, refresh = false) {
  if (!refresh && state.cache[key]) return state.cache[key];
  state.cache[key] = await apiRequest(`${modules[key].path}/`);
  return state.cache[key];
}

function renderNavigation() {
  const links = [['dashboard', '▦', 'Visão geral'], ...Object.entries(modules).map(([key, module]) => [key, module.icon, module.title]), ['configuracoes', '⚙', 'Configurações']];
  document.querySelector('#nav').innerHTML = links.map(([key, icon, title]) => {
    const pending = key === 'pedidos' && state.cache.pedidos
      ? `<span class="nav-count">${state.cache.pedidos.filter(order => order.status === 'pendente').length}</span>` : '';
    return `<a href="#/${key === 'dashboard' ? '' : key}" class="nav-link${state.current === key ? ' active' : ''}"><span class="nav-icon">${icon}</span><span>${title}</span>${pending}</a>`;
  }).join('');
  document.querySelector('#crumb-title').textContent = state.current === 'dashboard' ? 'Visão geral' : state.current === 'configuracoes' ? 'Configurações' : modules[state.current].title;
}

async function navigate() {
  const route = location.hash.replace(/^#\/?/, '') || 'dashboard';
  state.current = modules[route] || ['dashboard', 'configuracoes'].includes(route) ? route : 'dashboard';
  renderNavigation();
  const content = document.querySelector('#content');
  content.innerHTML = '<div class="loading-card">Carregando dados da operação…</div>';

  try {
    if (state.current === 'dashboard') {
      await Promise.all(Object.keys(modules).map(key => getCollection(key)));
      renderDashboard(content);
    } else if (state.current === 'configuracoes') {
      renderSettings(content);
    } else {
      await getCollection(state.current);
      if (state.current === 'pedidos') await Promise.all(['clientes', 'produtos'].map(getCollection));
      if (state.current === 'entregas') await Promise.all(['pedidos', 'clientes', 'entregadores'].map(getCollection));
      renderModule(content, state.current);
    }
    renderNavigation();
  } catch (error) {
    content.innerHTML = `<section class="panel error-panel"><strong>Não foi possível carregar os dados</strong><p>${escapeHTML(error.message)}</p><button class="button button-secondary" onclick="navigate()">Tentar novamente</button></section>`;
  }
}

function pageHeading(eyebrow, title, subtitle, action = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`;
}

function renderDashboard(root) {
  const orders = state.cache.pedidos;
  const customers = state.cache.clientes;
  const products = state.cache.produtos;
  const deliveries = state.cache.entregas;
  const couriers = state.cache.entregadores;
  const cards = [
    ['▤', 'Total de pedidos', orders.length, 'Todos os pedidos registrados', 'blue'],
    ['◷', 'Pedidos pendentes', orders.filter(order => order.status === 'pendente').length, 'Aguardando confirmação', 'amber'],
    ['↗', 'Em andamento', orders.filter(order => order.status === 'confirmado').length, 'Pedidos confirmados', 'violet'],
    ['✓', 'Pedidos concluídos', orders.filter(order => order.status === 'entregue').length, 'Marcados como entregues', 'green'],
    ['♙', 'Clientes', customers.length, 'Clientes cadastrados', 'sky'],
    ['▧', 'Produtos', products.length, `${products.filter(product => product.disponivel).length} disponíveis`, 'orange'],
    ['♧', 'Entregadores', couriers.length, 'Equipe cadastrada', 'pink'],
    ['⌁', 'Entregas realizadas', deliveries.filter(delivery => delivery.status === 'entregue').length, 'Status entregue', 'teal'],
  ];
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - 6 + index);
    const count = orders.filter(order => new Date(order.criado_em).toDateString() === date.toDateString()).length;
    return { label: date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''), count };
  });
  const maxDaily = Math.max(1, ...days.map(day => day.count));
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(); date.setDate(1); date.setMonth(date.getMonth() - 5 + index);
    const next = new Date(date); next.setMonth(next.getMonth() + 1);
    const count = orders.filter(order => new Date(order.criado_em) >= date && new Date(order.criado_em) < next).length;
    return { label: date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), count };
  });
  const deliveryDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - 6 + index);
    const count = deliveries.filter(delivery => new Date(delivery.data_entrega || delivery.criado_em).toDateString() === date.toDateString()).length;
    return { label: date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''), count };
  });
  const recent = [...orders].sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em)).slice(0, 5);
  const productSales = new Map();
  orders.forEach(order => order.itens.forEach(item => productSales.set(item.produto_id, (productSales.get(item.produto_id) || 0) + item.quantidade)));
  const bestSellers = [...productSales.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const cardMarkup = cards.map(([icon, title, value, caption, tone]) => `
    <article class="metric-card">
      <span class="metric-icon ${tone}">${icon}</span>
      <div class="metric-label">${title}</div>
      <strong>${value}</strong>
      <small>${caption}</small>
    </article>`).join('');
  const dailyMarkup = days.map(day => `
    <div class="bar-column">
      <span>${day.count}</span>
      <div style="height:${Math.max(3, day.count / maxDaily * 100)}%"></div>
      <small>${day.label}</small>
    </div>`).join('');
  const monthlyMarkup = monthly.map(month => `
    <div>
      <span>${month.count}</span>
      <i style="height:${Math.max(3, month.count / Math.max(1, ...monthly.map(item => item.count)) * 85)}%"></i>
      <small>${month.label}</small>
    </div>`).join('');
  const deliveryMarkup = deliveryDays.map(day => `
    <div>
      <span>${day.count}</span>
      <i class="delivery-bar" style="height:${Math.max(3, day.count / Math.max(1, ...deliveryDays.map(item => item.count)) * 85)}%"></i>
      <small>${day.label}</small>
    </div>`).join('');
  const sellerMarkup = bestSellers.length
    ? bestSellers.map(([id, quantity], index) => `
      <div>
        <span class="rank">${String(index + 1).padStart(2, '0')}</span>
        <b>${escapeHTML(products.find(product => product.id === id)?.nome || `Produto #${id}`)}</b>
        <small>${quantity} un.</small>
      </div>`).join('')
    : '<div class="empty-inline">Os produtos vendidos aparecerão aqui.</div>';
  const recentRows = recent.map(order => [
    `#${order.id}`,
    escapeHTML(customers.find(client => client.id === order.cliente_id)?.nome || `Cliente #${order.cliente_id}`),
    order.itens.length,
    currency(order.valor_total),
    statusBadge(order.status),
    formatDate(order.criado_em),
  ]);

  root.innerHTML = pageHeading(
    new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).toUpperCase(),
    'Visão geral',
    'Acompanhe os principais indicadores da operação.',
    '<button class="button button-secondary" onclick="refreshDashboard()">↻ Atualizar dados</button>',
  ) + `
    <section class="metrics-grid">${cardMarkup}</section>
    <section class="dashboard-charts">
      <article class="panel chart-panel">
        <div class="panel-title"><div><h2>Pedidos por dia</h2><p>Movimentação dos últimos sete dias</p></div><span class="chart-key"><i></i> Pedidos</span></div>
        <div class="bar-chart">${dailyMarkup}</div>
      </article>
      <article class="panel chart-panel">
        <div class="panel-title"><div><h2>Status dos pedidos</h2><p>Distribuição dos registros atuais</p></div></div>
        ${statusSummary(orders)}
      </article>
    </section>
    <section class="dashboard-lower">
      <article class="panel chart-panel"><div class="panel-title"><div><h2>Pedidos por mês</h2><p>Últimos seis meses</p></div></div><div class="month-chart">${monthlyMarkup}</div></article>
      <article class="panel chart-panel"><div class="panel-title"><div><h2>Evolução das entregas</h2><p>Últimos sete dias</p></div></div><div class="month-chart">${deliveryMarkup}</div></article>
      <article class="panel chart-panel"><div class="panel-title"><div><h2>Produtos mais vendidos</h2><p>Unidades nos pedidos carregados</p></div></div><div class="best-sellers">${sellerMarkup}</div></article>
    </section>
    <section class="panel recent-panel">
      <div class="panel-title"><div><h2>Pedidos recentes</h2><p>Últimas movimentações da loja</p></div><a class="text-link" href="#/pedidos">Ver todos →</a></div>
      ${renderTable(['PEDIDO', 'CLIENTE', 'ITENS', 'VALOR', 'STATUS', 'DATA'], recentRows)}
    </section>`;
}

function statusSummary(orders) {
  const values = [['entregue', '#16a678'], ['confirmado', '#3b82f6'], ['pendente', '#f59e0b'], ['cancelado', '#ef4444']];
  const total = Math.max(1, orders.length);
  const segments = values.map(([status, color]) => `${color} ${orders.filter(order => order.status === status).length / total * 100}%`).join(', ');
  return `<div class="status-donut" style="background:conic-gradient(${segments})"><div><strong>${orders.length}</strong><small>pedidos</small></div></div><div class="status-list">${values.map(([status, color]) => `<div><span><i style="background:${color}"></i>${labels[status]}</span><b>${orders.filter(order => order.status === status).length}</b></div>`).join('')}</div>`;
}

function renderTable(columns, rows) {
  if (!rows.length) return '<div class="empty-state">Nenhum registro encontrado.</div>';
  return `<div class="table-scroll"><table><thead><tr>${columns.map(column => `<th>${column}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function renderModule(root, key) {
  const module = modules[key];
  const statusOptions = key === 'pedidos' ? ['pendente', 'confirmado', 'entregue', 'cancelado'] : key === 'entregas' ? ['pendente', 'em_transito', 'entregue', 'cancelada'] : key === 'produtos' ? ['disponivel', 'indisponivel'] : [];
  root.innerHTML = pageHeading('GESTÃO DA OPERAÇÃO', module.title, `Gerencie e consulte ${module.title.toLowerCase()} cadastrados.`, `<button class="button button-primary" onclick="openForm('${key}')">＋ Novo ${module.singular}</button>`)
    + `<div class="list-toolbar"><input id="search" class="search-input" placeholder="⌕  Buscar ${module.title.toLowerCase()}…" oninput="filterRows('${key}')"><div class="filters">${statusOptions.length ? `<select id="status-filter" onchange="filterRows('${key}')"><option value="">Todos os status</option>${statusOptions.map(status => `<option value="${status}">${labels[status] || (status === 'disponivel' ? 'Disponível' : 'Indisponível')}</option>`).join('')}</select>` : ''}${key === 'pedidos' ? `<select id="client-filter" onchange="filterRows('${key}')"><option value="">Todos os clientes</option>${state.cache.clientes.map(client => `<option value="${client.id}">${escapeHTML(client.nome)}</option>`).join('')}</select>` : ''}<input id="date-from" type="date" aria-label="Data inicial" onchange="filterRows('${key}')"><input id="date-to" type="date" aria-label="Data final" onchange="filterRows('${key}')"><button class="button button-secondary" onclick="reloadModule('${key}')">↻</button></div></div>`
    + `<section class="panel list-panel"><div class="list-meta"><span id="result-count"></span><span>Dados sincronizados com a API</span></div><div id="list-table"></div><div class="pagination"><span id="page-count"></span><div><button class="button button-secondary" onclick="changePage(-1)">‹</button><button class="button button-secondary" onclick="changePage(1)">›</button></div></div></section>`;
  state.page = 1;
  filterRows(key);
}

function statusBadge(status) {
  const css = status === 'disponivel' || status === 'entregue' ? 'success' : status === 'pendente' ? 'warning' : status.startsWith('cancel') || status === 'indisponivel' ? 'danger' : 'info';
  return `<span class="status-badge ${css}"><i></i>${escapeHTML(labels[status] || (status === 'disponivel' ? 'Disponível' : status === 'indisponivel' ? 'Indisponível' : status))}</span>`;
}

function rowCells(key, item) {
  if (key === 'clientes') return [`<b>${escapeHTML(item.nome)}</b><small>ID ${item.id}</small>`, escapeHTML(item.email), escapeHTML(item.telefone), escapeHTML(item.endereco), formatDate(item.criado_em)];
  if (key === 'produtos') return [`<b>${escapeHTML(item.nome)}</b><small>ID ${item.id}</small>`, escapeHTML(item.descricao || 'Sem descrição'), currency(item.preco), statusBadge(item.disponivel ? 'disponivel' : 'indisponivel'), formatDate(item.criado_em)];
  if (key === 'pedidos') return [`<b>#${String(item.id).padStart(4, '0')}</b>`, escapeHTML(state.cache.clientes.find(client => client.id === item.cliente_id)?.nome || `Cliente #${item.cliente_id}`), `${item.itens.length} itens`, currency(item.valor_total), statusBadge(item.status), formatDate(item.criado_em)];
  if (key === 'entregas') return [`<b>ENT-${String(item.id).padStart(4, '0')}</b>`, `#${item.pedido_id}`, escapeHTML(state.cache.entregadores.find(courier => courier.id === item.entregador_id)?.nome || `Entregador #${item.entregador_id}`), escapeHTML(item.endereco_entrega), statusBadge(item.status), formatDate(item.data_entrega || item.criado_em)];
  return [`<b>${escapeHTML(item.nome)}</b><small>ID ${item.id}</small>`, escapeHTML(item.telefone), formatDate(item.criado_em)];
}

function filterRows(key) {
  if (!document.querySelector('#list-table')) return;
  const search = document.querySelector('#search').value.toLocaleLowerCase('pt-BR');
  const status = document.querySelector('#status-filter')?.value || '';
  const clientId = document.querySelector('#client-filter')?.value || '';
  const from = document.querySelector('#date-from').value;
  const to = document.querySelector('#date-to').value;
  state.filtered = state.cache[key].filter(item => {
    const created = String(item.criado_em || '').slice(0, 10);
    return JSON.stringify(item).toLocaleLowerCase('pt-BR').includes(search)
      && (!status || item.status === status || item.disponivel === (status === 'disponivel'))
      && (!clientId || String(item.cliente_id) === clientId)
      && (!from || created >= from) && (!to || created <= to);
  });
  const start = (state.page - 1) * PAGE_SIZE;
  const pageRows = state.filtered.slice(start, start + PAGE_SIZE);
  const rows = pageRows.map(item => [...rowCells(key, item), `<div class="row-actions"><button title="Detalhes" onclick="viewRecord('${key}',${item.id})">◉</button><button title="Editar" onclick="openForm('${key}',${item.id})">✎</button><button title="Excluir" onclick="deleteRecord('${key}',${item.id})">×</button></div>`]);
  document.querySelector('#list-table').innerHTML = renderTable([...modules[key].columns, 'AÇÕES'], rows);
  document.querySelector('#result-count').textContent = `${state.filtered.length} registros`;
  document.querySelector('#page-count').textContent = `Página ${state.page} de ${Math.max(1, Math.ceil(state.filtered.length / PAGE_SIZE))}`;
}

function changePage(delta) {
  state.page = Math.max(1, Math.min(Math.ceil(state.filtered.length / PAGE_SIZE) || 1, state.page + delta));
  filterRows(state.current);
}

async function reloadModule(key) {
  try { await getCollection(key, true); renderModule(document.querySelector('#content'), key); }
  catch (error) { notify(error.message, true); }
}

function makeField(key, field, record) {
  const [name, title, type, required] = field;
  const value = record?.[name] ?? '';
  if (name === 'status') {
    const values = key === 'pedidos' ? ['pendente', 'confirmado', 'entregue', 'cancelado'] : ['pendente', 'em_transito', 'entregue', 'cancelada'];
    return `<label>${title}<select name="${name}" required>${values.map(status => `<option value="${status}" ${value === status ? 'selected' : ''}>${labels[status]}</option>`).join('')}</select></label>`;
  }
  if (type === 'select') {
    const options = name === 'pedido_id' ? state.cache.pedidos.map(item => [item.id, `Pedido #${item.id}`]) : state.cache.entregadores.map(item => [item.id, item.nome]);
    return `<label>${title}<select name="${name}" required><option value="">Selecione</option>${options.map(([id, label]) => `<option value="${id}" ${Number(value) === id ? 'selected' : ''}>${escapeHTML(label)}</option>`).join('')}</select></label>`;
  }
  if (type === 'checkbox') return `<label class="checkbox-field"><input name="${name}" type="checkbox" ${value === false ? '' : 'checked'}><span>${title}</span></label>`;
  if (type === 'textarea') return `<label>${title}<textarea name="${name}" ${required ? 'required' : ''}>${escapeHTML(value)}</textarea></label>`;
  return `<label>${title}<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${required ? 'required' : ''} ${type === 'number' ? 'step="0.01" min="0.01"' : ''}></label>`;
}

function openForm(key, id = null) {
  const module = modules[key];
  const record = id ? state.cache[key].find(item => item.id === id) : null;
  let fields = module.fields;
  if (key === 'pedidos') fields = [['cliente_id', 'Cliente', 'select-client', true], ['status', 'Status', 'select', true]];
  const fieldHTML = fields.map(field => field[0] === 'cliente_id'
    ? `<label>Cliente<select name="cliente_id" required><option value="">Selecione</option>${state.cache.clientes.map(client => `<option value="${client.id}" ${record?.cliente_id === client.id ? 'selected' : ''}>${escapeHTML(client.nome)}</option>`).join('')}</select></label>`
    : makeField(key, field, record)).join('');
  const orderItems = key === 'pedidos' ? `<div id="order-items">${(record?.itens || [{ produto_id: '', quantidade: 1 }]).map((item, index) => itemField(index, item)).join('')}</div><button type="button" class="text-link add-order-item" onclick="addOrderItem()">＋ Adicionar produto</button><p class="form-hint">O valor total é calculado pelo backend com os preços atuais.</p>` : '';
  showModal(`<div class="modal-heading"><div><div class="eyebrow">${id ? 'EDITAR REGISTRO' : 'NOVO REGISTRO'}</div><h2>${id ? `Editar ${module.singular}` : `Novo ${module.singular}`}</h2></div><button class="close-button" onclick="closeModal()">×</button></div><form id="record-form">${fieldHTML}${orderItems}<div class="modal-actions"><button type="button" class="button button-secondary" onclick="closeModal()">Cancelar</button><button class="button button-primary" type="submit">Salvar ${module.singular}</button></div></form>`);
  document.querySelector('#record-form').addEventListener('submit', event => saveRecord(event, key, id));
}

function itemField(index, item = {}) {
  return `<div class="order-item-row"><select name="product_${index}" required><option value="">Selecione um produto</option>${state.cache.produtos.filter(product => product.disponivel).map(product => `<option value="${product.id}" ${item.produto_id === product.id ? 'selected' : ''}>${escapeHTML(product.nome)} · ${currency(product.preco)}</option>`).join('')}</select><input name="quantity_${index}" type="number" min="1" value="${item.quantidade || 1}" required><button type="button" class="close-button" onclick="this.parentElement.remove()">×</button></div>`;
}

function addOrderItem() {
  const index = document.querySelectorAll('#order-items .order-item-row').length;
  document.querySelector('#order-items').insertAdjacentHTML('beforeend', itemField(index));
}

async function saveRecord(event, key, id) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  let body;
  if (key === 'clientes') body = Object.fromEntries(['nome', 'email', 'telefone', 'endereco'].map(field => [field, String(form.get(field) || '').trim()]));
  if (key === 'produtos') body = { nome: String(form.get('nome') || '').trim(), descricao: String(form.get('descricao') || '').trim() || null, preco: Number(form.get('preco')), disponivel: form.has('disponivel') };
  if (key === 'entregadores') body = { nome: String(form.get('nome') || '').trim(), telefone: String(form.get('telefone') || '').trim() };
  if (key === 'entregas') body = { pedido_id: Number(form.get('pedido_id')), entregador_id: Number(form.get('entregador_id')), endereco_entrega: String(form.get('endereco_entrega') || '').trim(), status: form.get('status') || 'pendente' };
  if (key === 'pedidos') {
    const items = [...document.querySelectorAll('#order-items .order-item-row')].map(row => ({ produto_id: Number(row.querySelector('select').value), quantidade: Number(row.querySelector('input').value) }));
    body = { cliente_id: Number(form.get('cliente_id')), status: form.get('status') || 'pendente', itens: items };
  }
  const submit = event.currentTarget.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    await apiRequest(`${modules[key].path}${id ? `/${id}` : '/'}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    closeModal(); state.cache[key] = null; notify(`${modules[key].singular} salvo com sucesso.`); await navigate();
  } catch (error) { notify(error.message, true); submit.disabled = false; }
}

function showModal(content) { document.querySelector('#modal-root').innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><section class="modal">${content}</section></div>`; }
function closeModal() { document.querySelector('#modal-root').innerHTML = ''; }

function viewRecord(key, id) {
  const record = state.cache[key].find(item => item.id === id);
  if (key === 'pedidos') {
    const customer = state.cache.clientes.find(item => item.id === record.cliente_id);
    const items = record.itens.map(item => `<div class="detail-item"><span>${item.quantidade} × ${escapeHTML(state.cache.produtos.find(product => product.id === item.produto_id)?.nome || `Produto #${item.produto_id}`)}</span><b>${currency(item.preco_unitario * item.quantidade)}</b></div>`).join('');
    showModal(`<div class="modal-heading"><div><div class="eyebrow">DETALHES DO PEDIDO</div><h2>Pedido #${record.id}</h2></div><button class="close-button" onclick="closeModal()">×</button></div><div class="detail-line"><span>Cliente</span><b>${escapeHTML(customer?.nome || `Cliente #${record.cliente_id}`)}</b></div><div class="detail-line"><span>Status</span>${statusBadge(record.status)}</div><div class="detail-line"><span>Criado em</span><b>${formatDate(record.criado_em)}</b></div><h3 class="items-title">Itens do pedido</h3>${items}<div class="detail-total"><span>Total do pedido</span><b>${currency(record.valor_total)}</b></div>`);
  } else {
    const fields = Object.entries(record).map(([name, value]) => `<div class="detail-line"><span>${escapeHTML(name.replaceAll('_', ' '))}</span><b>${escapeHTML(typeof value === 'object' ? JSON.stringify(value) : value)}</b></div>`).join('');
    showModal(`<div class="modal-heading"><div><div class="eyebrow">DETALHES DO REGISTRO</div><h2>${modules[key].singular} #${id}</h2></div><button class="close-button" onclick="closeModal()">×</button></div>${fields}`);
  }
}

async function deleteRecord(key, id) {
  if (!window.confirm(`Excluir ${modules[key].singular} #${id}? Esta ação não pode ser desfeita.`)) return;
  try { await apiRequest(`${modules[key].path}/${id}`, { method: 'DELETE' }); state.cache[key] = null; notify('Registro excluído.'); await navigate(); }
  catch (error) { notify(error.message, true); }
}

async function refreshDashboard() { state.cache = {}; await navigate(); }

function renderSettings(root) {
  root.innerHTML = pageHeading('PREFERÊNCIAS', 'Configurações', 'Ajuste a conexão com a API do DeliveryPro.') + `<section class="panel settings-panel"><h2>Conexão com a API</h2><p>O frontend consome os dados do backend FastAPI configurado neste projeto.</p><label>Endereço base da API<input id="api-url" value="${escapeHTML(API_URL)}"></label><button class="button button-primary" onclick="saveAPIURL()">Salvar endereço</button><div class="settings-note"><span>Autenticação</span><b>Sessão protegida por token</b></div><div class="settings-note"><span>Pesquisa e paginação</span><b>Processadas localmente no navegador</b></div><a href="${escapeHTML(API_URL)}/docs" target="_blank" rel="noreferrer">Abrir documentação Swagger ↗</a></section>`;
}

function saveAPIURL() {
  const value = document.querySelector('#api-url').value.trim().replace(/\/$/, '');
  if (!value.startsWith('http://') && !value.startsWith('https://')) { notify('Informe um endereço começando com http:// ou https://.', true); return; }
  localStorage.setItem('deliverypro-api', value); window.location.reload();
}

document.querySelector('#theme').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('deliverypro-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});
if (localStorage.getItem('deliverypro-theme') === 'dark') document.body.classList.add('dark');
document.querySelector('#logout').addEventListener('click', () => {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  window.location.replace('login.html');
});

async function initializeApp() {
  if (!sessionStorage.getItem(AUTH_TOKEN_KEY)) {
    window.location.replace('login.html');
    return;
  }

  try {
    const admin = await apiRequest('/admins/me');
    document.querySelector('#admin-name').textContent = admin.nome;
    document.querySelector('#admin-email').textContent = admin.email;
    document.querySelector('#admin-avatar').textContent = admin.nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  } catch (error) {
    if (error.status !== 401) {
      document.querySelector('#content').innerHTML = `<section class="panel error-panel"><strong>Não foi possível validar sua sessão</strong><p>${escapeHTML(error.message)}</p><button class="button button-secondary" onclick="initializeApp()">Tentar novamente</button></section>`;
    }
    return;
  }

  window.addEventListener('hashchange', navigate);
  await navigate();
  apiRequest('/').then(() => {
    document.querySelector('#api-state').textContent = 'Conectada';
    document.querySelector('#api-pill').innerHTML = '<i></i> API conectada';
  }).catch(() => {
    document.querySelector('#api-state').textContent = 'Indisponível';
    document.querySelector('#api-pill').innerHTML = '<i class="offline"></i> API indisponível';
  });
}

initializeApp();
