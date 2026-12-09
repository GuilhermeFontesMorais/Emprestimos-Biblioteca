interface Livro {
    readonly id: number;
    titulo: string;
    categoria: string;
    total: number;
    emprestados: number;
    ativo: boolean;
    observacao?: string;
}

type AcaoEmprestimo = "emprestar" | "devolver";
type TipoMensagem = "erro" | "sucesso";
type ClassificacaoMovimento = "Alto" | "Moderado" | "Baixo";

type ResultadoOperacao =
    | { tipo: "sucesso"; mensagem: string; livro: Livro }
    | { tipo: "erro"; mensagem: string };

// Cada registro representa o acervo de uma categoria.
const livros: Livro[] = [
    { id: 1, titulo: "Acervo de Literaturas", categoria: "Literaturas", total: 50, emprestados: 35, ativo: true },
    { id: 2, titulo: "Acervo de Ciências", categoria: "Ciências", total: 30, emprestados: 20, ativo: true },
    { id: 3, titulo: "Acervo de História", categoria: "História", total: 40, emprestados: 30, ativo: true },
    { id: 4, titulo: "Acervo de Tecnologia", categoria: "Tecnologia", total: 20, emprestados: 15, ativo: true },
    { id: 5, titulo: "Acervo Infantil", categoria: "Infantil", total: 35, emprestados: 28, ativo: true, observacao: "Acervo destinado ao público infantil." },
    { id: 6, titulo: "Outros livros", categoria: "Outros", total: 30, emprestados: 22, ativo: true }
];

const valorReferencia: number = 25;

function calcularTotalEmprestimos(acervo: readonly Livro[]): number {
    return acervo
        .filter((livro) => livro.ativo)
        .reduce((soma, livro) => soma + livro.emprestados, 0);
}

function calcularMedia(total: number, quantidade: number): number {
    if (quantidade === 0) return 0;
    return total / quantidade;
}

function contarAcimaReferencia(acervo: readonly Livro[], referencia: number): number {
    return acervo.filter((livro) => livro.ativo && livro.emprestados > referencia).length;
}

function classificarMovimento(total: number): ClassificacaoMovimento {
    if (total >= 150) return "Alto";
    if (total >= 100) return "Moderado";
    return "Baixo";
}

function operarEmprestimo(livro: Livro, acao: AcaoEmprestimo, quantidade: number): ResultadoOperacao {
    if (!livro.ativo) {
        return { tipo: "erro", mensagem: `O registro "${livro.categoria}" está inativo.` };
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        return { tipo: "erro", mensagem: "Informe uma quantidade inteira maior que zero." };
    }

    if (acao === "emprestar") {
        const disponiveis = livro.total - livro.emprestados;
        if (quantidade > disponiveis) {
            return {
                tipo: "erro",
                mensagem: `Não há exemplares suficientes de "${livro.categoria}". Disponíveis: ${disponiveis}.`
            };
        }

        livro.emprestados += quantidade;
        return {
            tipo: "sucesso",
            mensagem: `${quantidade} livro(s) de "${livro.categoria}" emprestado(s) com sucesso.`,
            livro
        };
    }

    if (quantidade > livro.emprestados) {
        return {
            tipo: "erro",
            mensagem: `Não é possível devolver ${quantidade} livro(s). Emprestados atualmente: ${livro.emprestados}.`
        };
    }

    livro.emprestados -= quantidade;
    return {
        tipo: "sucesso",
        mensagem: `${quantidade} livro(s) de "${livro.categoria}" devolvido(s) com sucesso.`,
        livro
    };
}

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

    setTimeout(() => boxAlerta.classList.add("hidden"), 4000);
}

function atualizarTabela(): void {
    const linhasTabela = document.querySelectorAll<HTMLTableRowElement>("tbody tr");
    const livrosAtivos = livros.filter((livro) => livro.ativo);

    livrosAtivos.forEach((livro, index) => {
        const linha = linhasTabela[index];
        if (!linha) return;

        const celulas = linha.querySelectorAll<HTMLTableCellElement>("td");
        const disponiveis = livro.total - livro.emprestados;

        if (celulas[0]) celulas[0].textContent = livro.categoria;
        if (celulas[1]) celulas[1].textContent = String(livro.total);
        if (celulas[2]) celulas[2].textContent = String(livro.emprestados);
        if (celulas[3]) celulas[3].textContent = String(disponiveis);
    });
}

function atualizarPainel(): void {
    const livrosAtivos = livros.filter((livro) => livro.ativo);
    const total = calcularTotalEmprestimos(livrosAtivos);
    const media = calcularMedia(total, livrosAtivos.length);
    const acimaRef = contarAcimaReferencia(livrosAtivos, valorReferencia);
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

function ehAcaoEmprestimo(valor: string): valor is AcaoEmprestimo {
    return valor === "emprestar" || valor === "devolver";
}

const formulario = document.getElementById("form-adicionar");

if (formulario instanceof HTMLFormElement) {
    formulario.addEventListener("submit", (evento: SubmitEvent) => {
        evento.preventDefault();

        const selectLivro = document.getElementById("categoria-select");
        const selectAcao = document.getElementById("acao-select");
        const inputQuantidade = document.getElementById("quantidade-input");

        if (
            !(selectLivro instanceof HTMLSelectElement) ||
            !(selectAcao instanceof HTMLSelectElement) ||
            !(inputQuantidade instanceof HTMLInputElement)
        ) {
            return;
        }

        const idLivro = Number(selectLivro.value);
        const quantidade = Number(inputQuantidade.value);
        const acaoSelecionada = selectAcao.value;

        if (!Number.isInteger(idLivro) || !Number.isFinite(quantidade) || !ehAcaoEmprestimo(acaoSelecionada)) {
            exibirMensagem("Por favor, preencha os campos corretamente.", "erro");
            return;
        }

        const livro = livros.find((item) => item.id === idLivro);
        if (!livro) {
            exibirMensagem("Por favor, selecione um registro válido.", "erro");
            return;
        }

        const resultado = operarEmprestimo(livro, acaoSelecionada, quantidade);
        exibirMensagem(resultado.mensagem, resultado.tipo);

        if (resultado.tipo === "erro") return;

        atualizarTabela();
        atualizarPainel();
        formulario.reset();
    });
}

atualizarTabela();
atualizarPainel();

export {};
