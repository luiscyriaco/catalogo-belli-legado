let carrinho = JSON.parse(localStorage.getItem("carrinho_belli")) || [];

const listaProdutosEl = document.getElementById("lista-produtos");
const contadorCarrinhoEl = document.getElementById("contador-carrinho");
const modalCarrinhoEl = document.getElementById("modal-carrinho");
const itensCarrinhoEl = document.getElementById("itens-carrinho");
const valorTotalEl = document.getElementById("valor-total");

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderizarProdutos(categoria = "todos") {
  listaProdutosEl.innerHTML = "";
  const filtrados =
    categoria === "todos"
      ? PRODUTOS
      : PRODUTOS.filter((p) => p.categoria === categoria);

  filtrados.forEach((produto) => {
    const card = document.createElement("article");
    card.className = "card-produto";
    card.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
            <h3>${produto.nome}</h3>
            <p class="card-detalhe">${produto.detalhe}</p>
            <p class="card-preco">${formatarMoeda(produto.preco)}</p>
            <button class="btn-adicionar" onclick="adicionarAoCarrinho(${produto.id})">
                + Adicionar ao Pedido
            </button>
        `;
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

// Filtros
document.querySelectorAll(".btn-filtro").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".btn-filtro")
      .forEach((b) => b.classList.remove("ativo"));
    btn.classList.add("ativo");
    renderizarProdutos(btn.dataset.categoria);
  });
});

// Controles do Modal
document.getElementById("abrir-carrinho").addEventListener("click", () => {
  renderizarCarrinho();
  modalCarrinhoEl.classList.add("aberto");
});

document.getElementById("fechar-carrinho").addEventListener("click", () => {
  modalCarrinhoEl.classList.remove("aberto");
});

// Envio para WhatsApp
document.getElementById("finalizar-whatsapp").addEventListener("click", () => {
  if (carrinho.length === 0) {
    alert("Adicione pelo menos um produto antes de enviar o pedido.");
    return;
  }

  const nome =
    document.getElementById("nome-cliente").value.trim() || "Cliente";
  const obs = document.getElementById("obs-pedido").value.trim();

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

  if (obs) {
    mensagem += `\n*Observações:* ${obs}\n`;
  }

  const url = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, "_blank");
});

// Inicialização
renderizarProdutos();
atualizarBadge();
