let carrinho = JSON.parse(localStorage.getItem("carrinho_belli")) || [];

const CONFIG_PIX = {
  chave: "cibellialmeida890@gmail.com",
  nomeRecebedor: "BELLI LEGADO",
  cidade: "SAO PAULO",
};

const listaProdutosEl = document.getElementById("lista-produtos");
const contadorCarrinhoEl = document.getElementById("contador-carrinho");
const modalCarrinhoEl = document.getElementById("modal-carrinho");
const itensCarrinhoEl = document.getElementById("itens-carrinho");
const valorTotalEl = document.getElementById("valor-total");
const filtrosContainerEl = document.getElementById("filtros-categoria");
const formaPagamentoEl = document.getElementById("forma-pagamento");
const areaPixEl = document.getElementById("area-pix");
const codigoPixInputEl = document.getElementById("codigo-pix-copia-cola");
const btnCopiarPixEl = document.getElementById("btn-copiar-pix");
const statusPixEl = document.getElementById("status-pix");

const GRUPOS_CATEGORIA_FIXOS = {
  doces: ["doce de leite", "doces de leite", "cocadas", "cocada", "doces"],
  geleias: [
    "geleias",
    "geleia",
    "caldas",
    "calda",
    "doces de frutas",
    "compotas",
  ],
  padaria: ["confeitaria", "padaria", "paes de mel", "pao de mel", "biscoitos"],
  queijos: ["queijos", "queijo", "laticinios", "laticinio"],
};

function normalizarTexto(texto = "") {
  return texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function mapearParaFiltro(categoriaProduto = "") {
  const catNorm = normalizarTexto(categoriaProduto);
  for (const [chaveFiltro, aliases] of Object.entries(GRUPOS_CATEGORIA_FIXOS)) {
    if (aliases.includes(catNorm) || catNorm === chaveFiltro) {
      return chaveFiltro;
    }
  }
  return catNorm;
}

function sincronizarFiltrosDinamicos() {
  if (!filtrosContainerEl) return;

  const botoesExistentes = Array.from(
    filtrosContainerEl.querySelectorAll(".btn-filtro"),
  );
  const categoriasCobertas = new Set(["todos"]);

  botoesExistentes.forEach((btn) => {
    const val = normalizarTexto(btn.dataset.categoria || "");
    if (val) categoriasCobertas.add(val);
  });

  const categoriasExtras = new Map();

  PRODUTOS.forEach((produto) => {
    if (!produto.categoria) return;
    const grupo = mapearParaFiltro(produto.categoria);
    if (!categoriasCobertas.has(grupo) && !categoriasExtras.has(grupo)) {
      categoriasExtras.set(grupo, produto.categoria.trim());
    }
  });

  categoriasExtras.forEach((rotuloOriginal, slugCategoria) => {
    const novoBtn = document.createElement("button");
    novoBtn.className = "btn-filtro";
    novoBtn.dataset.categoria = slugCategoria;
    novoBtn.textContent = rotuloOriginal;
    filtrosContainerEl.appendChild(novoBtn);
  });
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Lightbox para ampliar imagem ao clicar ou tocar
let lightboxEl = null;
let lightboxImgEl = null;
let lightboxTituloEl = null;
let lightboxDetalheEl = null;

function criarLightboxImagem() {
  if (lightboxEl) return;

  lightboxEl = document.createElement("div");
  lightboxEl.id = "lightbox-imagem-produto";
  lightboxEl.setAttribute("role", "dialog");
  lightboxEl.setAttribute("aria-modal", "true");
  lightboxEl.style.cssText = [
    "position:fixed",
    "inset:0",
    "background:rgba(0,0,0,0.82)",
    "display:none",
    "align-items:center",
    "justify-content:center",
    "z-index:9999",
    "padding:20px",
    "touch-action:manipulation",
  ].join(";");

  const caixa = document.createElement("div");
  caixa.style.cssText = [
    "position:relative",
    "max-width:90vw",
    "max-height:90vh",
    "display:flex",
    "flex-direction:column",
    "align-items:center",
    "gap:10px",
  ].join(";");

  const btnFechar = document.createElement("button");
  btnFechar.type = "button";
  btnFechar.innerHTML = "&times;";
  btnFechar.setAttribute("aria-label", "Fechar imagem ampliada");
  btnFechar.style.cssText = [
    "position:absolute",
    "top:-14px",
    "right:-14px",
    "width:36px",
    "height:36px",
    "border-radius:50%",
    "border:none",
    "background:#fff",
    "color:#222",
    "font-size:24px",
    "line-height:1",
    "cursor:pointer",
    "touch-action:manipulation",
    "box-shadow:0 2px 10px rgba(0,0,0,0.35)",
  ].join(";");

  lightboxImgEl = document.createElement("img");
  lightboxImgEl.style.cssText = [
    "max-width:85vw",
    "max-height:76vh",
    "object-fit:contain",
    "border-radius:8px",
    "background:#fff",
    "box-shadow:0 8px 30px rgba(0,0,0,0.45)",
  ].join(";");

  const legenda = document.createElement("div");
  legenda.style.cssText = "text-align:center;color:#fff;";

  lightboxTituloEl = document.createElement("p");
  lightboxTituloEl.style.cssText =
    "margin:0;font-weight:700;font-size:1.05rem;";

  lightboxDetalheEl = document.createElement("small");
  lightboxDetalheEl.style.cssText = "display:block;opacity:0.9;margin-top:2px;";

  legenda.appendChild(lightboxTituloEl);
  legenda.appendChild(lightboxDetalheEl);

  caixa.appendChild(btnFechar);
  caixa.appendChild(lightboxImgEl);
  caixa.appendChild(legenda);
  lightboxEl.appendChild(caixa);
  document.body.appendChild(lightboxEl);

  const fechar = () => {
    lightboxEl.style.display = "none";
    lightboxImgEl.src = "";
  };

  btnFechar.addEventListener("click", fechar);
  lightboxEl.addEventListener("click", (e) => {
    if (e.target === lightboxEl) fechar();
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      lightboxEl &&
      lightboxEl.style.display === "flex"
    ) {
      fechar();
    }
  });
}

function abrirImagemAmpliada(src, titulo, detalhe) {
  criarLightboxImagem();
  if (!src) return;
  lightboxImgEl.src = src;
  lightboxImgEl.alt = titulo || "Imagem do produto";
  lightboxTituloEl.textContent = titulo || "";
  lightboxDetalheEl.textContent = detalhe || "";
  lightboxEl.style.display = "flex";
}

function associarAcionamentoMouseOuTouch(elemento, callback) {
  let inicioX = 0;
  let inicioY = 0;
  let bloqueouClickSintetico = false;

  elemento.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      inicioX = e.clientX;
      inicioY = e.clientY;
    },
    { passive: true },
  );

  elemento.addEventListener("pointerup", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const dx = Math.abs(e.clientX - inicioX);
    const dy = Math.abs(e.clientY - inicioY);
    if (dx <= 10 && dy <= 10) {
      bloqueouClickSintetico = true;
      setTimeout(() => {
        bloqueouClickSintetico = false;
      }, 350);
      callback(e);
    }
  });

  elemento.addEventListener("click", (e) => {
    if (bloqueouClickSintetico) {
      bloqueouClickSintetico = false;
      return;
    }
    callback(e);
  });
}

function renderizarProdutos(categoria = "todos") {
  listaProdutosEl.innerHTML = "";
  const filtroNorm = normalizarTexto(categoria);

  const filtrados =
    filtroNorm === "todos"
      ? PRODUTOS
      : PRODUTOS.filter((p) => {
          const catDireta = normalizarTexto(p.categoria);
          const grupoMapeado = mapearParaFiltro(p.categoria);
          return catDireta === filtroNorm || grupoMapeado === filtroNorm;
        });

  filtrados.forEach((produto) => {
    const imagemSrc = produto.imagem ? produto.imagem.trim() : "";
    const card = document.createElement("article");
    card.className = "card-produto";
    card.innerHTML = `
            <img src="${imagemSrc}" alt="${produto.nome}" loading="lazy" style="cursor:zoom-in;touch-action:manipulation;" onerror="this.onerror=null;this.style.display='none';">
            <h3>${produto.nome}</h3>
            <p class="card-detalhe">${produto.detalhe}</p>
            <p class="card-preco">${formatarMoeda(produto.preco)}</p>
            <button class="btn-adicionar" onclick="adicionarAoCarrinho(${produto.id})">
                + Adicionar ao Pedido
            </button>
        `;

    const imgEl = card.querySelector("img");
    if (imgEl && imagemSrc) {
      associarAcionamentoMouseOuTouch(imgEl, () => {
        if (imgEl.style.display !== "none") {
          abrirImagemAmpliada(imagemSrc, produto.nome, produto.detalhe);
        }
      });
    }

    listaProdutosEl.appendChild(card);
  });
}

function salvarCarrinho() {
  localStorage.setItem("carrinho_belli", JSON.stringify(carrinho));
  atualizarBadge();
}

function atualizarBadge() {
  const totalItens = carrinho.reduce((acc, item) => acc + item.qtd, 0);
  contadorCarrinhoEl.textContent = totalItens;
}

function adicionarAoCarrinho(id) {
  const itemExistente = carrinho.find((item) => item.id === id);
  if (itemExistente) {
    itemExistente.qtd++;
  } else {
    const produto = PRODUTOS.find((p) => p.id === id);
    if (!produto) return;
    carrinho.push({ ...produto, qtd: 1 });
  }
  salvarCarrinho();
}

function alterarQuantidade(id, delta) {
  const index = carrinho.findIndex((item) => item.id === id);
  if (index === -1) return;

  carrinho[index].qtd += delta;
  if (carrinho[index].qtd <= 0) {
    carrinho.splice(index, 1);
  }
  salvarCarrinho();
  renderizarCarrinho();
  if (formaPagamentoEl && formaPagamentoEl.value === "Pix") {
    atualizarAreaPix();
  }
}

function renderizarCarrinho() {
  if (carrinho.length === 0) {
    itensCarrinhoEl.innerHTML = `<p class="carrinho-vazio">Seu carrinho está vazio.</p>`;
    valorTotalEl.textContent = "R$ 0,00";
    return;
  }

  itensCarrinhoEl.innerHTML = "";
  let total = 0;

  carrinho.forEach((item) => {
    const subtotal = item.preco * item.qtd;
    total += subtotal;

    const div = document.createElement("div");
    div.className = "item-carrinho";
    div.innerHTML = `
            <div>
                <strong>${item.nome}</strong><br>
                <small>${formatarMoeda(item.preco)} cada</small>
            </div>
            <div class="controles-qtd">
                <button class="btn-qtd" onclick="alterarQuantidade(${item.id}, -1)">-</button>
                <span>${item.qtd}</span>
                <button class="btn-qtd" onclick="alterarQuantidade(${item.id}, 1)">+</button>
            </div>
        `;
    itensCarrinhoEl.appendChild(div);
  });

  valorTotalEl.textContent = formatarMoeda(total);
}

// Pix Copia e Cola (BR Code / EMV)
function sanitizarEmv(texto, limite) {
  return texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, limite);
}

function campoEmv(id, valor) {
  const tamanho = String(valor.length).padStart(2, "0");
  return `${id}${tamanho}${valor}`;
}

function crc16Ccitt(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function gerarPixCopiaCola(valorTotal) {
  const chave = (CONFIG_PIX.chave || "").trim();
  if (!chave || chave === "SUA_CHAVE_PIX_AQUI") {
    return "";
  }

  const nome = sanitizarEmv(CONFIG_PIX.nomeRecebedor, 25) || "BELLI LEGADO";
  const cidade = sanitizarEmv(CONFIG_PIX.cidade, 15) || "SAO PAULO";

  const merchantAccountInfo = campoEmv(
    "26",
    `${campoEmv("00", "br.gov.bcb.pix")}${campoEmv("01", chave)}`,
  );
  const valorCampo =
    typeof valorTotal === "number" && valorTotal > 0
      ? campoEmv("54", valorTotal.toFixed(2))
      : "";

  const semCrc =
    `${campoEmv("00", "01")}` +
    `${merchantAccountInfo}` +
    `${campoEmv("52", "0000")}` +
    `${campoEmv("53", "986")}` +
    `${valorCampo}` +
    `${campoEmv("58", "BR")}` +
    `${campoEmv("59", nome)}` +
    `${campoEmv("60", cidade)}` +
    `${campoEmv("62", campoEmv("05", "***"))}` +
    `6304`;

  return `${semCrc}${crc16Ccitt(semCrc)}`;
}

function atualizarAreaPix() {
  if (!formaPagamentoEl || !areaPixEl) return;

  const ehPix = formaPagamentoEl.value === "Pix";
  areaPixEl.hidden = !ehPix;
  if (statusPixEl) statusPixEl.textContent = "";

  if (!ehPix) {
    if (codigoPixInputEl) codigoPixInputEl.value = "";
    return;
  }

  const total = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);
  const codigo = gerarPixCopiaCola(total);
  if (codigoPixInputEl) {
    codigoPixInputEl.value =
      codigo || "Configure CONFIG_PIX.chave em js/app.js";
  }
}

function registrarEventosFiltros() {
  document.querySelectorAll(".btn-filtro").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".btn-filtro")
        .forEach((b) => b.classList.remove("ativo"));
      btn.classList.add("ativo");
      renderizarProdutos(btn.dataset.categoria);
    });
  });
}

// Controles do Modal
document.getElementById("abrir-carrinho").addEventListener("click", () => {
  renderizarCarrinho();
  atualizarAreaPix();
  modalCarrinhoEl.classList.add("aberto");
});

document.getElementById("fechar-carrinho").addEventListener("click", () => {
  modalCarrinhoEl.classList.remove("aberto");
});

if (formaPagamentoEl) {
  formaPagamentoEl.addEventListener("change", atualizarAreaPix);
}

if (btnCopiarPixEl) {
  btnCopiarPixEl.addEventListener("click", async () => {
    const codigo = codigoPixInputEl ? codigoPixInputEl.value.trim() : "";
    if (!codigo || codigo.startsWith("Configure ")) {
      if (statusPixEl) statusPixEl.textContent = "Chave Pix não configurada.";
      return;
    }

    try {
      await navigator.clipboard.writeText(codigo);
      if (statusPixEl) statusPixEl.textContent = "Código Pix copiado!";
    } catch {
      if (codigoPixInputEl) {
        codigoPixInputEl.select();
        document.execCommand("copy");
      }
      if (statusPixEl)
        statusPixEl.textContent = "Código selecionado para copiar.";
    }
  });
}

// Envio para WhatsApp
document.getElementById("finalizar-whatsapp").addEventListener("click", () => {
  if (carrinho.length === 0) {
    alert("Adicione pelo menos um produto antes de enviar o pedido.");
    return;
  }

  const nome =
    document.getElementById("nome-cliente").value.trim() || "Cliente";
  const obs = document.getElementById("obs-pedido").value.trim();
  const formaPagamento = formaPagamentoEl ? formaPagamentoEl.value : "";

  let total = 0;
  let mensagem = `*Olá, Belli Legado!* Gostaria de fazer um pedido:\n\n`;
  mensagem += `*Cliente:* ${nome}\n`;
  mensagem += `------------------------------\n`;

  carrinho.forEach((item) => {
    const subtotal = item.preco * item.qtd;
    total += subtotal;
    mensagem += `• ${item.qtd}x *${item.nome}* (${item.detalhe}) - ${formatarMoeda(subtotal)}\n`;
  });

  mensagem += `------------------------------\n`;
  mensagem += `*Total Estimado: ${formatarMoeda(total)}*\n`;

  if (formaPagamento) {
    mensagem += `*Forma de Pagamento:* ${formaPagamento}\n`;
  }

  if (obs) {
    mensagem += `\n*Observações:* ${obs}\n`;
  }

  const url = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, "_blank");
});

// Inicialização
sincronizarFiltrosDinamicos();
registrarEventosFiltros();
renderizarProdutos();
atualizarBadge();
