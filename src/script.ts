interface CategoriaAcervo {
    nome: string;
    totalExemplares: number;
    emprestados: number;
}

type TipoMensagem = "erro" | "sucesso";

// 1. Variáveis de estado global
// Array de objetos: representa o acervo da biblioteca
const categoriasAcervo: CategoriaAcervo[] = [
    { nome: "Literaturas", totalExemplares: 50, emprestados: 35 },
    { nome: "Ciências", totalExemplares: 30, emprestados: 20 },
    { nome: "História", totalExemplares: 40, emprestados: 30 },
    { nome: "Tecnologia", totalExemplares: 20, emprestados: 15 },
    { nome: "Infantil", totalExemplares: 35, emprestados: 28 },
    { nome: "Outros", totalExemplares: 30, emprestados: 22 }
];
const mesAnalise = "Outubro de 2026";
const valorReferencia = 25; // Meta de corte para saber se uma categoria teve "alto movimento"

// 2. Funções de cálculo
function calcularTotalEmprestimos(categorias: CategoriaAcervo[]): number {
    // reduce() percorre o array e acumula a propriedade 'emprestados' de cada categoria
    return categorias.reduce((soma, categoria) => soma + categoria.emprestados, 0);
}

function calcularMedia(total: number, quantidade: number): number {
    if (quantidade === 0) return 0; // Previne divisão por zero
    return total / quantidade;
}

function contarAcimaReferencia(categorias: CategoriaAcervo[], referencia: number): number {
    // filter() cria uma lista contendo apenas quem atende ao critério; length pega o total
    return categorias.filter((categoria) => categoria.emprestados > referencia).length;
}

function classificarMovimento(total: number): string {
    if (total >= 150) {
        return "Alto";
    } else if (total >= 100 && total < 150) {
        return "Moderado";
    } else {
        return "Baixo";
    }
}

// 3. Feedback visual ao usuário
function exibirMensagem(texto: string, tipo: TipoMensagem): void {
    const boxAlerta = document.getElementById("mensagem-alerta");
    if (!boxAlerta) return;

    boxAlerta.textContent = texto;
    boxAlerta.classList.remove(
        "hidden", "bg-red-100", "text-red-700", "border-red-300",
        "bg-green-100", "text-green-700", "border-green-300"
    );

    if (tipo === "erro") {
        boxAlerta.classList.add("bg-red-100", "text-red-700", "border", "border-red-300");
    } else {
        boxAlerta.classList.add("bg-green-100", "text-green-700", "border", "border-green-300");
    }

    setTimeout(() => {
        boxAlerta.classList.add("hidden");
    }, 4000);
}

// 4. Manipulação do DOM
function atualizarTabela(): void {
    const linhasTabela = document.querySelectorAll<HTMLTableRowElement>("tbody tr");

    categoriasAcervo.forEach((categoria, index) => {
        const linha = linhasTabela[index];
        if (!linha) return;

        const celulas = linha.querySelectorAll<HTMLTableCellElement>("td");
        const disponiveis = categoria.totalExemplares - categoria.emprestados;

        if (celulas[0]) celulas[0].textContent = categoria.nome;
        if (celulas[1]) celulas[1].textContent = String(categoria.totalExemplares);
        if (celulas[2]) celulas[2].textContent = String(categoria.emprestados);
        if (celulas[3]) celulas[3].textContent = String(disponiveis);
    });
}

function atualizarPainel(): void {
    const total = calcularTotalEmprestimos(categoriasAcervo);
    const media = calcularMedia(total, categoriasAcervo.length);
    const acimaRef = contarAcimaReferencia(categoriasAcervo, valorReferencia);
    const classificacao = classificarMovimento(total);

    const elementoTotal = document.getElementById("total-emprestimos");
    const elementoMedia = document.getElementById("media-emprestimos");
    const elementoAcima = document.getElementById("registros-acima");
    const elementoClassificacao = document.getElementById("classificacao-movimento");

    if (elementoTotal) elementoTotal.textContent = `${total} empréstimos`;
    if (elementoMedia) elementoMedia.textContent = `${media.toFixed(1)} por categoria`;
    if (elementoAcima) elementoAcima.textContent = `${acimaRef} categorias (>${valorReferencia})`;
    if (elementoClassificacao) elementoClassificacao.textContent = classificacao;
}

// 5. Lógica do formulário
const formulario = document.getElementById("form-adicionar");

if (formulario instanceof HTMLFormElement) {
    formulario.addEventListener("submit", (evento: SubmitEvent) => {
        evento.preventDefault();

        const selectCategoria = document.getElementById("categoria-select");
        const selectAcao = document.getElementById("acao-select");
        const inputQuantidade = document.getElementById("quantidade-input");

        if (
            !(selectCategoria instanceof HTMLSelectElement) ||
            !(selectAcao instanceof HTMLSelectElement) ||
            !(inputQuantidade instanceof HTMLInputElement)
        ) {
            return;
        }

        const indiceCategoria = Number(selectCategoria.value);
        const acao = selectAcao.value;
        const quantidadeAdicional = Number(inputQuantidade.value);

        if (
            !Number.isInteger(indiceCategoria) ||
            indiceCategoria < 0 ||
            !Number.isFinite(quantidadeAdicional) ||
            quantidadeAdicional <= 0
        ) {
            exibirMensagem("Por favor, preencha os campos corretamente.", "erro");
            return;
        }

        const categoria = categoriasAcervo[indiceCategoria];
        if (!categoria) {
            exibirMensagem("Por favor, selecione uma categoria válida.", "erro");
            return;
        }

        if (acao === "emprestar") {
            const disponiveis = categoria.totalExemplares - categoria.emprestados;

            if (quantidadeAdicional > disponiveis) {
                exibirMensagem(
                    `Erro: Não há exemplares suficientes de "${categoria.nome}". Disponíveis: ${disponiveis}`,
                    "erro"
                );
                return;
            }

            categoria.emprestados += quantidadeAdicional;
            exibirMensagem(`Sucesso! ${quantidadeAdicional} livro(s) de "${categoria.nome}" emprestado(s).`, "sucesso");
        } else if (acao === "devolver") {
            if (quantidadeAdicional > categoria.emprestados) {
                exibirMensagem(
                    `Erro: Não é possível devolver ${quantidadeAdicional} livro(s). Emprestados atualmente: ${categoria.emprestados}`,
                    "erro"
                );
                return;
            }

            categoria.emprestados -= quantidadeAdicional;
            exibirMensagem(`Sucesso! ${quantidadeAdicional} livro(s) de "${categoria.nome}" devolvido(s).`, "sucesso");
        } else {
            exibirMensagem("Por favor, selecione uma ação válida.", "erro");
            return;
        }

        atualizarTabela();
        atualizarPainel();
        formulario.reset();
    });
}

// 6. Inicialização da página
atualizarTabela();
atualizarPainel();

export {};
