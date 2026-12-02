/* ===========================================================
   DASHBOARD.JS
   Controla o dashboard: menu, busca, pedidos, produtos,
   notificações, carrinho, favoritos e a tela de perfil.
   Depende de utils.js.
   Perfil integrado à API; pedidos e produtos demonstrativos.
   =========================================================== */

/* -----------------------------------------------------------
   DADOS DE EXEMPLO
   ----------------------------------------------------------- */
const STATUS = {
  processando: "Processando",
  enviado: "Enviado",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

const ORDERS = [
  { id: "#1048", product: "Fone de ouvido Bluetooth", date: "21/11/2026", value: 189.9, status: "processando", payment: "Cartão de crédito (3x)", delivery: "Previsão: 28/11/2026" },
  { id: "#1042", product: "Carregador portátil 10.000 mAh", date: "18/11/2026", value: 129.9, status: "enviado", payment: "Pix", delivery: "Previsão: 25/11/2026" },
  { id: "#1037", product: "Mouse sem fio", date: "09/11/2026", value: 79.9, status: "entregue", payment: "Cartão de crédito", delivery: "Entregue em 14/11/2026" },
  { id: "#1029", product: "Teclado mecânico", date: "02/11/2026", value: 349.0, status: "entregue", payment: "Boleto", delivery: "Entregue em 08/11/2026" },
  { id: "#1021", product: "Capa para notebook 15\"", date: "25/10/2026", value: 59.9, status: "cancelado", payment: "Pix", delivery: "Pedido cancelado" },
];

const PRODUCTS = [
  { id: 1, name: "Fone Bluetooth", category: "Áudio", price: 189.9, oldPrice: 249.9, icon: "bx-headphone" },
  { id: 2, name: "Mouse sem fio", category: "Periféricos", price: 79.9, icon: "bx-mouse" },
  { id: 3, name: "Teclado mecânico", category: "Periféricos", price: 349.0, oldPrice: 399.0, icon: "bx-keyboard" },
  { id: 4, name: "Smartwatch", category: "Wearables", price: 459.9, icon: "bx-watch" },
  { id: 5, name: "Caixa de som portátil", category: "Áudio", price: 219.0, oldPrice: 279.0, icon: "bx-speaker" },
  { id: 6, name: "Notebook 15\"", category: "Computadores", price: 3299.0, icon: "bx-laptop" },
  { id: 7, name: "Câmera de ação", category: "Fotografia", price: 599.0, icon: "bx-camera" },
  { id: 8, name: "Smartphone 128 GB", category: "Celulares", price: 1899.0, oldPrice: 2199.0, icon: "bx-mobile" },
];

const CART_KEY = "utilistore_cart";
const FAVS_KEY = "utilistore_favs";

/* -----------------------------------------------------------
   FUNÇÕES AUXILIARES
   ----------------------------------------------------------- */
function brl(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Remove acentos e deixa em minúsculas (busca mais amigável)
function normalize(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function loadList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    /* sem espaço ou bloqueado: ignora */
  }
}

function setBadge(element, count) {
  element.textContent = count > 99 ? "99+" : String(count);
  element.hidden = count === 0;
}

// Aviso rápido na parte de baixo da tela
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

/* -----------------------------------------------------------
   INICIALIZAÇÃO DA PÁGINA
   ----------------------------------------------------------- */
async function contaApi(rota, metodo = "GET", dados) {
  const resposta = await fetch("https://utilistore-p3zv.onrender.com/api/" + rota, {
    method: metodo, headers: { Authorization: "Bearer " + localStorage.getItem("utilistoreToken"), "Content-Type": "application/json" },
    ...(dados ? { body: JSON.stringify(dados) } : {})
  });
  const resultado = resposta.status === 204 ? {} : await resposta.json();
  if (!resposta.ok) { const erro = new Error(resultado.message || "Falha na operação."); erro.status = resposta.status; throw erro; }
  return resultado;
}
function sair() {
  localStorage.removeItem("utilistoreToken");
  localStorage.removeItem("utilistoreCliente");
  window.location.href = "index.html";
}
async function initDashboard() {
  if (!localStorage.getItem("utilistoreToken")) return sair();
  let cliente;
  try { cliente = await contaApi("auth/me"); }
  catch (erro) { if ([401,403,404].includes(erro.status)) return sair(); alert("Não foi possível carregar o perfil. Recarregue a página."); return; }
  const avatarKey = "utilistore_avatar_" + cliente.id;
  const session = { name: cliente.nome, email: cliente.email, phone: cliente.telefone, bio: cliente.biografia || "", type: "usuario", avatar: localStorage.getItem(avatarKey) || "" };
  document.getElementById("profCpf").value = cliente.cpf || "";

  // Sem login: volta para a tela inicial
  if (!session) {
    window.location.href = "index.html";
    return;
  }

  /* ---------- Elementos ---------- */
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  const menuBtn = document.getElementById("menuBtn");

  const notifBtn = document.getElementById("notifBtn");
  const notifMenu = document.getElementById("notifMenu");
  const notifBadge = document.getElementById("notifBadge");
  const userBtn = document.getElementById("userBtn");
  const userMenu = document.getElementById("userMenu");
  const cartBtn = document.getElementById("cartBtn");
  const cartBadge = document.getElementById("cartBadge");

  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  const statsBox = document.getElementById("stats");
  const orderFilters = document.getElementById("orderFilters");
  const ordersBody = document.getElementById("ordersBody");
  const ordersEmpty = document.getElementById("ordersEmpty");
  const productGrid = document.getElementById("productGrid");
  const productsEmpty = document.getElementById("productsEmpty");

  const orderModal = document.getElementById("orderModal");
  const orderModalBody = document.getElementById("orderModalBody");

  /* ---------- Estado ---------- */
  let currentFilter = "todos";
  let cart = loadList(CART_KEY);
  let favs = loadList(FAVS_KEY);
  let notifs = [
    { id: 1, text: "Seu pedido #1042 saiu para entrega.", time: "Há 2 horas", read: false },
    { id: 2, text: "Novas ofertas em eletrônicos para você.", time: "Ontem", read: false },
    { id: 3, text: "Pedido #1037 entregue com sucesso.", time: "Há 9 dias", read: true },
  ];

  /* =========================================================
     NAVEGAÇÃO ENTRE TELAS
     ========================================================= */
  function showView(name) {
    document.querySelectorAll(".view").forEach((view) => {
      view.hidden = view.id !== "view-" + name;
    });
  }

  function setActiveNav(label) {
    document.querySelectorAll("#nav .nav-item").forEach((item) => {
      item.classList.toggle("active", item.dataset.label === label);
    });
  }

  function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function navigate(label) {
    setActiveNav(label);
    closeSidebar();
    closeMenus();

    if (label === "Configurações") { showView("settings"); window.scrollTo(0,0); return; }
    if (label === "Perfil") {
      showView("profile");
      window.scrollTo(0, 0);
      return;
    }

    if (label === "Dashboard" || label === "Meus pedidos" || label === "Produtos") {
      showView("home");
      if (label === "Meus pedidos") scrollToSection("ordersSection");
      else if (label === "Produtos") scrollToSection("productsSection");
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Carrinho, Favoritos, Endereços, Configurações: ainda em construção
    document.getElementById("placeholderTitle").textContent = label;
    showView("placeholder");
    window.scrollTo(0, 0);
  }

  document.querySelectorAll("#nav .nav-item").forEach((item) => {
    item.addEventListener("click", () => navigate(item.dataset.label));
  });

  // Menu lateral no celular
  function openSidebar() {
    sidebar.classList.add("open");
    overlay.hidden = false;
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.hidden = true;
  }

  menuBtn.addEventListener("click", openSidebar);
  overlay.addEventListener("click", closeSidebar);

  /* ---------- Sair ---------- */
  function logout() {
    sair();
  }

  document.getElementById("logoutBtn").addEventListener("click", logout);
  document.getElementById("logoutBtn2").addEventListener("click", logout);

  /* =========================================================
     MENUS SUSPENSOS (notificações e usuário)
     ========================================================= */
  function closeMenus() {
    notifMenu.hidden = true;
    userMenu.hidden = true;
  }

  notifBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const wasHidden = notifMenu.hidden;
    closeMenus();
    notifMenu.hidden = !wasHidden;
  });

  userBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const wasHidden = userMenu.hidden;
    closeMenus();
    userMenu.hidden = !wasHidden;
  });

  userMenu.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.go));
  });

  // Clicar fora fecha os menus
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".menu-wrap")) closeMenus();
  });

  cartBtn.addEventListener("click", () => navigate("Carrinho"));

  /* ---------- Notificações ---------- */
  function renderNotifs() {
    const unread = notifs.filter((n) => !n.read).length;
    setBadge(notifBadge, unread);

    notifMenu.innerHTML =
      '<div class="dropdown-head"><strong>Notificações</strong>' +
      '<button type="button" class="link-btn" data-readall>Marcar como lidas</button></div>' +
      notifs
        .map(
          (n) =>
            `<button type="button" class="notif-item${n.read ? "" : " unread"}" data-notif="${n.id}">` +
            `<span>${n.text}</span><small>${n.time}</small></button>`
        )
        .join("");
  }

  notifMenu.addEventListener("click", (event) => {
    // Evita que o clique feche o menu quando a lista é redesenhada
    event.stopPropagation();

    if (event.target.closest("[data-readall]")) {
      notifs.forEach((n) => (n.read = true));
      renderNotifs();
      return;
    }

    const item = event.target.closest("[data-notif]");
    if (item) {
      const notif = notifs.find((n) => n.id === Number(item.dataset.notif));
      if (notif) notif.read = true;
      renderNotifs();
    }
  });

  /* =========================================================
     RESUMO, PEDIDOS E PRODUTOS
     ========================================================= */
  function renderStats() {
    const inProgress = ORDERS.filter((o) => o.status === "processando" || o.status === "enviado").length;
    const totalSpent = ORDERS.filter((o) => o.status !== "cancelado").reduce((sum, o) => sum + o.value, 0);

    const cards = [
      { icon: "bx-package", value: ORDERS.length, label: "Pedidos" },
      { icon: "bx-time-five", value: inProgress, label: "Em andamento" },
      { icon: "bx-heart", value: favs.length, label: "Favoritos" },
      { icon: "bx-wallet", value: brl(totalSpent), label: "Total gasto" },
    ];

    statsBox.innerHTML = cards
      .map(
        (c) =>
          `<div class="stat-card"><span class="stat-icon"><i class="bx ${c.icon}"></i></span>` +
          `<div><span class="stat-value">${c.value}</span><span class="stat-label">${c.label}</span></div></div>`
      )
      .join("");
  }

  function renderFilters() {
    const options = [["todos", "Todos"], ...Object.entries(STATUS)];
    orderFilters.innerHTML = options
      .map(
        ([key, label]) =>
          `<button type="button" class="filter-btn${key === currentFilter ? " active" : ""}" data-filter="${key}">${label}</button>`
      )
      .join("");
  }

  function renderOrders() {
    const list = currentFilter === "todos" ? ORDERS : ORDERS.filter((o) => o.status === currentFilter);

    ordersBody.innerHTML = list
      .map(
        (o) =>
          `<tr><td><strong>${o.id}</strong></td><td>${o.product}</td><td>${o.date}</td>` +
          `<td>${brl(o.value)}</td><td><span class="status ${o.status}">${STATUS[o.status]}</span></td>` +
          `<td><button type="button" class="btn-details" data-order="${o.id}">Detalhes</button></td></tr>`
      )
      .join("");

    ordersEmpty.hidden = list.length > 0;
  }

  orderFilters.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-filter]");
    if (!btn) return;
    currentFilter = btn.dataset.filter;
    renderFilters();
    renderOrders();
  });

  function renderProducts() {
    const term = normalize(searchInput.value.trim());
    const list = PRODUCTS.filter((p) => !term || normalize(p.name + " " + p.category).includes(term));

    productGrid.innerHTML = list
      .map((p) => {
        const isFav = favs.includes(p.id);
        const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
        return (
          `<article class="product"><div class="product-img"><i class="bx ${p.icon}"></i>` +
          (discount ? `<span class="tag">-${discount}%</span>` : "") +
          `<button type="button" class="fav-btn${isFav ? " active" : ""}" data-fav="${p.id}" aria-label="Favoritar">` +
          `<i class="bx ${isFav ? "bxs-heart" : "bx-heart"}"></i></button></div>` +
          `<div class="product-body"><small>${p.category}</small><h3>${p.name}</h3>` +
          `<div class="price"><strong>${brl(p.price)}</strong>${p.oldPrice ? `<s>${brl(p.oldPrice)}</s>` : ""}</div>` +
          `<button type="button" class="btn-add" data-add="${p.id}">Adicionar ao carrinho</button></div></article>`
        );
      })
      .join("");

    productsEmpty.hidden = list.length > 0;
  }

  productGrid.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add]");
    const favBtn = event.target.closest("[data-fav]");

    if (addBtn) {
      cart.push(Number(addBtn.dataset.add));
      saveList(CART_KEY, cart);
      setBadge(cartBadge, cart.length);
      const product = PRODUCTS.find((p) => p.id === Number(addBtn.dataset.add));
      showToast(`${product.name} adicionado ao carrinho.`);
    }

    if (favBtn) {
      const id = Number(favBtn.dataset.fav);
      favs = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
      saveList(FAVS_KEY, favs);
      renderProducts();
      renderStats();
    }
  });

  /* ---------- Busca e ofertas ---------- */
  searchInput.addEventListener("input", renderProducts);

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    renderProducts();
    navigate("Produtos");
  });

  document.getElementById("offersBtn").addEventListener("click", () => {
    navigate("Produtos");
    showToast("Produtos em oferta estão marcados com a etiqueta de desconto.");
  });

  /* ---------- Modal de detalhes do pedido ---------- */
  function openOrderModal(id) {
    const order = ORDERS.find((o) => o.id === id);
    if (!order) return;

    const rows = [
      ["Pedido", order.id],
      ["Produto", order.product],
      ["Data", order.date],
      ["Valor", brl(order.value)],
      ["Status", STATUS[order.status]],
      ["Pagamento", order.payment],
      ["Entrega", order.delivery],
    ];

    orderModalBody.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    orderModal.hidden = false;
  }

  function closeOrderModal() {
    orderModal.hidden = true;
  }

  ordersBody.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-order]");
    if (btn) openOrderModal(btn.dataset.order);
  });

  document.getElementById("closeOrderModal").addEventListener("click", closeOrderModal);
  orderModal.addEventListener("click", (event) => {
    if (event.target === orderModal) closeOrderModal();
  });

  // Tecla Esc fecha menus, modal e menu lateral
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenus();
      closeOrderModal();
      closeSidebar();
    }
  });

  /* =========================================================
     PERFIL
     ========================================================= */
  const nameInput = document.getElementById("profName");
  const emailInput = document.getElementById("profEmail");
  const phoneInput = document.getElementById("profPhone");
  const bioInput = document.getElementById("profBio");
  const nameError = document.getElementById("profNameError");
  const emailError = document.getElementById("profEmailError");
  const phoneError = document.getElementById("profPhoneError");
  const profileAlert = document.getElementById("profileAlert");

  const avatarImg = document.getElementById("avatarImg");
  const avatarInitials = document.getElementById("avatarInitials");
  const avatarInput = document.getElementById("avatarInput");
  const removeAvatarBtn = document.getElementById("removeAvatarBtn");
  const topAvatar = document.getElementById("avatar");

  function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // Atualiza tudo o que aparece na tela com os dados da sessão
  function renderProfile() {
    const typeLabel = session.type === "vendedor" ? "Vendedor" : "Cliente";
    const initials = getInitials(session.name);

    // Formulário
    nameInput.value = session.name;
    emailInput.value = session.email;
    phoneInput.value = session.phone || "";
    bioInput.value = session.bio || "";
    const typeRadio = document.querySelector(`input[name="profType"][value="${session.type}"]`);
    if (typeRadio) typeRadio.checked = true;

    // Cartão resumo
    document.getElementById("summaryName").textContent = session.name;
    document.getElementById("summaryEmail").textContent = session.email;
    document.getElementById("summaryType").textContent = typeLabel;
    avatarInitials.textContent = initials;

    // Topo da página e boas-vindas
    document.getElementById("welcomeName").textContent = session.name.split(" ")[0];
    document.getElementById("userName").textContent = session.name;
    document.getElementById("userRole").textContent = typeLabel;

    // Foto (ou iniciais)
    if (session.avatar) {
      avatarImg.src = session.avatar;
      avatarImg.hidden = false;
      avatarInitials.hidden = true;
      removeAvatarBtn.hidden = false;
      topAvatar.style.backgroundImage = `url("${session.avatar}")`;
      topAvatar.textContent = "";
    } else {
      avatarImg.hidden = true;
      avatarInitials.hidden = false;
      removeAvatarBtn.hidden = true;
      topAvatar.style.backgroundImage = "";
      topAvatar.textContent = initials;
    }
  }

  // Salva a sessão e atualiza o cadastro do usuário (caso o e-mail tenha mudado)
  function persist() { if (session.avatar) localStorage.setItem(avatarKey, session.avatar); else localStorage.removeItem(avatarKey); }

  /* ---------- Foto de perfil ---------- */
  avatarInput.addEventListener("change", () => {
    const file = avatarInput.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) { showAlert(profileAlert, "Selecione uma imagem válida.", "error"); return; }
    if (file.size > 1024 * 1024) {
      showAlert(profileAlert, "A imagem deve ter no máximo 1 MB.", "error");
      avatarInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const previous = session.avatar;
      session.avatar = reader.result;
      try {
        persist(session.email);
        hideAlert(profileAlert);
      } catch (e) {
        session.avatar = previous;
        showAlert(profileAlert, "Não foi possível salvar a foto (imagem muito grande).", "error");
      }
      renderProfile();
    };
    reader.readAsDataURL(file);
    avatarInput.value = "";
  });

  removeAvatarBtn.addEventListener("click", () => {
    session.avatar = "";
    persist(session.email);
    renderProfile();
  });

  /* ---------- Salvar alterações ---------- */
  document.getElementById("profileForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    hideAlert(profileAlert);
    setFieldError(nameError, "");
    setFieldError(emailError, "");
    setFieldError(phoneError, "");

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const bio = bioInput.value.trim();
    const type = document.querySelector('input[name="profType"]:checked').value;

    let hasError = false;

    if (!isValidName(name)) {
      setFieldError(nameError, "Informe um nome válido, com predominância de letras (3 a 150 caracteres).");
      hasError = true;
    }

    if (!email) {
      setFieldError(emailError, "Informe seu e-mail.");
      hasError = true;
    } else if (!isValidEmail(email)) {
      setFieldError(emailError, "Digite um e-mail válido.");
      hasError = true;
    }

    if (phone && phone.replace(/\D/g, "").length < 10) {
      setFieldError(phoneError, "Digite um telefone válido com DDD.");
      hasError = true;
    }

    if (hasError) {
      showAlert(profileAlert, "Corrija os campos destacados para continuar.", "error");
      return;
    }

    try {
      const dados = await contaApi("clientes/me", "PUT", { nome: name, email, telefone: phone, biografia: bio, tipo: type });
      Object.assign(session, { name: dados.nome, email: dados.email, phone: dados.telefone, bio: dados.biografia || "" });
      renderProfile();
      showAlert(profileAlert, "Perfil atualizado com sucesso!", "success");
    } catch (erro) { showAlert(profileAlert, erro.message, "error"); }
  });
  const settingsMessage = document.getElementById("settingsMessage");
  document.querySelectorAll(".toggle-password[data-target]").forEach(button => {
    button.addEventListener("click", () => togglePasswordVisibility(document.getElementById(button.dataset.target), button));
  });
  let settingsBusy = false;
  for (const [id, rota, metodo] of [["senhaForm", "clientes/me/senha", "PUT"], ["excluirForm", "clientes/me", "DELETE"]]) {
    document.getElementById(id).addEventListener("submit", async event => {
      event.preventDefault();
      if (settingsBusy) return;
      hideAlert(settingsMessage);
      const dados = Object.fromEntries(new FormData(event.target));
      const erroLocal = message => showAlert(settingsMessage, message, "error");
      if (metodo === "PUT") {
        if (!dados.senhaAtual) return erroLocal("Informe a senha atual.");
        if (dados.senhaAtual === dados.novaSenha) return erroLocal("A nova senha deve ser diferente da senha atual.");
        if (dados.novaSenha.length < 8 || !/[A-Za-z]/.test(dados.novaSenha) || !/\d/.test(dados.novaSenha) || new TextEncoder().encode(dados.novaSenha).length > 72) return erroLocal("Use ao menos 8 caracteres, com letras e números (até 72 bytes).");
      } else {
        if (!dados.senha) return erroLocal("Confirme sua senha.");
        if (!confirm("Excluir sua conta permanentemente?")) return;
      }
      settingsBusy = true;
      const buttons = document.querySelectorAll(".settings-card button[type=submit]");
      buttons.forEach(button => button.disabled = true);
      try {
        await contaApi(rota, metodo, dados);
        if (metodo === "DELETE") {
          localStorage.removeItem(avatarKey);
          sessionStorage.setItem("utilistoreAccountDeleted", "1");
          sair();
        } else {
          event.target.reset();
          resetPasswordVisibility(event.target);
          showAlert(settingsMessage, "Senha alterada com sucesso!", "success");
        }
      } catch (erro) { showAlert(settingsMessage, erro.message, "error"); }
      finally {
        settingsBusy = false;
        buttons.forEach(button => button.disabled = false);
      }
    });
  }

  /* ---------- Primeira renderização ---------- */
  renderProfile();
  renderNotifs();
  setBadge(cartBadge, cart.length);
  renderStats();
  renderFilters();
  renderOrders();
  renderProducts();
  showView("home");
}

document.addEventListener("DOMContentLoaded", initDashboard);
