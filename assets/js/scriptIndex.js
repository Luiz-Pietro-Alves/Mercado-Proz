
const produtosLocalStorage = JSON.parse(localStorage.getItem("Produtos")) || [];

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

// Converte preços para centavos, evitando erros de arredondamento
function paraCentavos(preco) {
    if (typeof preco === "string") {
        preco = preco.trim().replace("R$", "").trim();

        if (preco.includes(",")) {
            preco = preco.replace(/\./g, "").replace(",", ".");
        }
    }

    return Math.round(Number(preco) * 100);
}

function formatarPreco(preco) {
    return formatadorMoeda.format(paraCentavos(preco) / 100);
}

// Elementos principais
const listaProdutos = document.getElementById("lista-produtos");
const filtroCategoria = document.getElementById("filtroCategoria");
const ordenar = document.getElementById("Ordenar");
const pesquisaInput = document.getElementById("pesquisa");

function escreveNaTela(produtos) {
    listaProdutos.innerHTML = produtos.length
        ? produtos.map(produto => `
            <div class="col">
                <div class="card h-100 shadow-sm produto-card">
                    ${produto.img ? `<img src="${produto.img}" class="card-img-top" alt="${produto.nome}">` : ""}
                    <div class="card-body">
                        <h3 class="card-title h5">${produto.nome}</h3>
                        <p class="fw-bold text-success mb-0">
                            ${formatarPreco(produto.preco)}
                        </p>
                        <p class="card-text text-muted">${produto.categoria}</p>
                        <button type="button"
                            class="btn m-3 favoritos-btn"
                            onclick="adicionarAoFavorito(${produto.id})">
                            ✨
                        </button>
                    </div>
                    <button class="btn btn-brand m-2"
                        onclick="adicionarAoCarrinho(${produto.id})">
                        Adicionar ao Carrinho
                    </button>
                </div>
            </div>
        `).join("")
        : `<div class="col-12"><div class="empty-state">Nenhum produto encontrado</div></div>`;
}

escreveNaTela(produtosLocalStorage);

// FILTROS E PESQUISA

const categoriasUnicas = [
    ...new Set(produtosLocalStorage.map(produto => produto.categoria))
];

filtroCategoria.innerHTML += categoriasUnicas.map(categoria => `
    <option value="${categoria}">${categoria}</option>
`).join("");

function atualizaListaProdutos() {
    let produtosExibidos = [...produtosLocalStorage];

    if (filtroCategoria.value !== "Todas") {
        produtosExibidos = produtosExibidos.filter(
            produto => produto.categoria === filtroCategoria.value
        );
    }

    if (ordenar.value === "precoMenor") {
        produtosExibidos.sort(
            (a, b) => paraCentavos(a.preco) - paraCentavos(b.preco)
        );
    } else if (ordenar.value === "precoMaior") {
        produtosExibidos.sort(
            (a, b) => paraCentavos(b.preco) - paraCentavos(a.preco)
        );
    }

    const pesquisa = pesquisaInput.value.toLowerCase();

    produtosExibidos = produtosExibidos.filter(produto =>
        produto.nome.toLowerCase().includes(pesquisa)
    );

    escreveNaTela(produtosExibidos);
}

filtroCategoria.addEventListener("change", atualizaListaProdutos);
ordenar.addEventListener("change", atualizaListaProdutos);
pesquisaInput.addEventListener("input", atualizaListaProdutos);

// CARRINHO

const carrinho = JSON.parse(localStorage.getItem("Carrinho")) || [];

function salvarCarrinho() {
    localStorage.setItem("Carrinho", JSON.stringify(carrinho));
}

function adicionarAoCarrinho(id) {
    const produto = produtosLocalStorage.find(item => item.id === id);

    if (!produto) return;

    const item = carrinho.find(item => item.id === id);

    if (item) {
        item.quantidade++;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            categoria: produto.categoria,
            img: produto.img,
            quantidade: 1
        });
    }

    salvarCarrinho();
    desenhaCarrinho();
}

function retirarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id === id);

    if (index === -1) return;

    if (carrinho[index].quantidade > 1) {
        carrinho[index].quantidade--;
    } else {
        carrinho.splice(index, 1);
    }

    salvarCarrinho();
    desenhaCarrinho();
}

function apagarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id === id);

    if (index === -1) return;

    carrinho.splice(index, 1);

    salvarCarrinho();
    desenhaCarrinho();
}

function calcularTotalCarrinho() {
    return carrinho.reduce((total, item) => {
        return total + paraCentavos(item.preco) * item.quantidade;
    }, 0);
}

function desenhaCarrinho() {
    let linhas = "";
    let unidades = 0;

    carrinho.forEach(item => {
        unidades += item.quantidade;

        linhas += `
            <div class="item-carrinho border-bottom py-2">
                <strong>${item.nome}</strong>
                <div>${item.quantidade} x ${formatarPreco(item.preco)}</div>

                <button class="btn btn-sm btn-outline-success"
                    onclick="adicionarAoCarrinho(${item.id})">+</button>

                <button class="btn btn-sm btn-outline-success"
                    onclick="retirarDoCarrinho(${item.id})">-</button>

                <button class="btn btn-sm btn-outline-danger"
                    onclick="apagarDoCarrinho(${item.id})">Remover</button>
            </div>
        `;
    });

    document.getElementById("itens-carrinho").innerHTML =
        linhas || "<p>Seu carrinho está vazio.</p>";

    document.getElementById("contador-carrinho").textContent = unidades;

    document.getElementById("total-carrinho").textContent =
        formatadorMoeda.format(calcularTotalCarrinho() / 100);
}

function limparCarrinho() {
    if (carrinho.length === 0) return;

    if (!confirm("Deseja realmente esvaziar o carrinho?")) return;

    carrinho.length = 0;

    salvarCarrinho();
    desenhaCarrinho();
}

desenhaCarrinho();

// ABRIR E FECHAR CARRINHO E FAVORITOS

const btnCarrinho = document.getElementById("btn-carrinho");
const carrinhoLateral = document.getElementById("meu-carrinho");
const btnFavoritos = document.getElementById("btn-favoritos");
const listaFavoritosContainer =
    document.getElementById("lista-favoritos-container");

btnCarrinho.addEventListener("click", () => {
    carrinhoLateral.hidden = !carrinhoLateral.hidden;
});

btnFavoritos.addEventListener("click", () => {
    listaFavoritosContainer.hidden = !listaFavoritosContainer.hidden;
});

// FAVORITOS

const favoritos = JSON.parse(localStorage.getItem("Favoritos")) || [];

function adicionarAoFavorito(id) {
    const produto = produtosLocalStorage.find(item => item.id === id);

    if (!produto) return;

    const item = favoritos.find(item => item.id === id);

    if (item) {
        alert("Produto já está nos favoritos");
        return;
    }

    favoritos.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        categoria: produto.categoria,
        img: produto.img
    });

    localStorage.setItem("Favoritos", JSON.stringify(favoritos));
    desenhaFavoritos();
}

function desenhaFavoritos() {
    const listaFavoritos = document.getElementById("lista-favoritos");

    document.getElementById("contador-favorito").textContent =
        favoritos.length;

    listaFavoritos.innerHTML = favoritos.length
        ? favoritos.map(item => `
            <div class="col">
                <div class="card h-100 shadow-sm produto-card">
                    ${item.img ? `<img src="${item.img}" class="card-img-top" alt="${item.nome}">` : ""}
                    <div class="card-body">
                        <h3 class="card-title h5">${item.nome}</h3>
                        <p class="fw-bold text-success mb-0">
                            ${formatarPreco(item.preco)}
                        </p>
                        <p class="card-text text-muted">${item.categoria}</p>
                    </div>

                    <button class="btn btn-brand m-2"
                        onclick="adicionarAoCarrinho(${item.id})">
                        Adicionar ao Carrinho
                    </button>

                    <button class="btn btn-outline-danger m-2"
                        onclick="removerDosFavoritos(${item.id})">
                        Remover dos Favoritos
                    </button>
                </div>
            </div>
        `).join("")
        : `<div class="col-12"><div class="empty-state">Nenhum favorito adicionado</div></div>`;
}

function removerDosFavoritos(id) {
    const index = favoritos.findIndex(item => item.id === id);

    if (index === -1) return;

    favoritos.splice(index, 1);

    localStorage.setItem("Favoritos", JSON.stringify(favoritos));
    desenhaFavoritos();
}

function limparFavorito() {
    if (!favoritos.length) return;

    favoritos.length = 0;

    localStorage.setItem("Favoritos", JSON.stringify(favoritos));
    desenhaFavoritos();
}

desenhaFavoritos();

// ========================================
// NOVA FUNCIONALIDADE: FINALIZAR COMPRAS
// ========================================

// Histórico de compras finalizadas
const comprasFinalizadas =
    JSON.parse(localStorage.getItem("ComprasFinalizadas")) || [];

function salvarHistorico() {
    localStorage.setItem(
        "ComprasFinalizadas",
        JSON.stringify(comprasFinalizadas)
    );
}

// Finalizar compra
function finalizarCompra() {
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    const total = calcularTotalCarrinho();

    const confirmar = confirm(
        `Deseja finalizar sua compra?\n\nTotal: ${formatadorMoeda.format(total / 100)}`
    );

    if (!confirmar) return;

    // Cria uma cópia dos produtos para guardar no histórico
    const novaCompra = {
        id: Date.now(),
        data: new Date().toISOString(),
        produtos: carrinho.map(item => ({
            id: item.id,
            nome: item.nome,
            preco: item.preco,
            categoria: item.categoria,
            img: item.img,
            quantidade: item.quantidade
        })),
        total: total
    };

    // Registra a compra
    comprasFinalizadas.push(novaCompra);

    salvarHistorico();

    // Esvazia somente o carrinho
    carrinho.length = 0;

    salvarCarrinho();
    desenhaCarrinho();
    desenhaHistorico();

    alert("Compra finalizada com sucesso! Obrigado pela preferência.");
}

// ========================================
// HISTÓRICO DE COMPRAS
// ========================================

function desenhaHistorico() {
    const listaHistorico = document.getElementById("lista-historico");
    const totalGasto = document.getElementById("total-gasto");
    const contadorCompras = document.getElementById("contador-compras");

    const somaTotal = comprasFinalizadas.reduce(
        (total, compra) => total + compra.total,
        0
    );

    totalGasto.textContent =
        formatadorMoeda.format(somaTotal / 100);

    contadorCompras.textContent = comprasFinalizadas.length;
    document.getElementById("contador-compras-menu").textContent =comprasFinalizadas.length;
    listaHistorico.innerHTML = comprasFinalizadas.length
        ? [...comprasFinalizadas].reverse().map(compra => {
            const dataCompra = new Date(compra.data).toLocaleString("pt-BR");

            const produtos = compra.produtos.map(item => `
                <div class="historico-produto">
                    <span>${item.nome} (${item.quantidade}x)</span>
                    <strong>
                        ${formatadorMoeda.format(
                            paraCentavos(item.preco) * item.quantidade / 100
                        )}
                    </strong>
                </div>
            `).join("");

            return `
                <div class="compra-historico card shadow-sm mb-3">
                    <div class="card-body">
                        <h3 class="h5">Compra #${compra.id}</h3>

                        <p class="text-muted mb-2">
                            Data: ${dataCompra}
                        </p>

                        <div>${produtos}</div>

                        <hr>

                        <div class="d-flex justify-content-between align-items-center">
                            <strong>Total da compra:</strong>
                            <strong class="text-success">
                                ${formatadorMoeda.format(compra.total / 100)}
                            </strong>
                        </div>
                    </div>
                </div>
            `;
        }).join("")
        : `<div class="empty-state">Você ainda não realizou nenhuma compra.</div>`;
}

// Limpar histórico
function limparHistorico() {
    if (comprasFinalizadas.length === 0) return;

    const confirmar = confirm(
        "Tem certeza que deseja apagar todo o histórico de compras?"
    );

    if (!confirmar) return;

    comprasFinalizadas.length = 0;

    salvarHistorico();
    desenhaHistorico();
}

// Botão de abrir histórico

const btnHistorico = document.getElementById("btn-historico");
const historicoContainer = document.getElementById("historico-container");

btnHistorico.addEventListener("click", function () {

    const estaEscondido = historicoContainer.hidden;

    historicoContainer.hidden = !estaEscondido;

    if (estaEscondido) {
        desenhaHistorico();

        historicoContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

});


// Atualiza o histórico quando a página abre
desenhaHistorico();
