
"use strict";

// ========================================
// CONFIGURAÇÕES INICIAIS
// ========================================

const CHAVE_ALUNOS = "fitControlAlunos";

let alunos = JSON.parse(localStorage.getItem(CHAVE_ALUNOS)) || [];

const form = document.getElementById("formAluno");
const lista = document.getElementById("listaAlunos");
const pesquisa = document.getElementById("pesquisa");

const campoId = document.getElementById("alunoId");
const campoNome = document.getElementById("nome");
const campoCPF = document.getElementById("cpf");
const campoTelefone = document.getElementById("telefone");
const campoEmail = document.getElementById("email");
const campoPlano = document.getElementById("plano");
const campoStatus = document.getElementById("status");

const btnSalvar = document.getElementById("btnSalvar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");

// ========================================
// SALVAR DADOS
// ========================================

function salvarDados() {
    localStorage.setItem(CHAVE_ALUNOS, JSON.stringify(alunos));
}

// ========================================
// NOTIFICAÇÕES
// ========================================

function mostrarMensagem(mensagem, tipo = "sucesso") {
    const notificacao = document.getElementById("notificacao");

    notificacao.textContent = mensagem;
    notificacao.className = "notificacao mostrar";

    if (tipo === "erro") {
        notificacao.classList.add("erro");
    }

    setTimeout(() => {
        notificacao.classList.remove("mostrar");
    }, 3000);
}

// ========================================
// VALIDAÇÃO DE CPF
// ========================================

function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, "");

    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
        return false;
    }

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(cpf[i]) * (10 - i);
    }

    let resto = (soma * 10) % 11;

    if (resto === 10) resto = 0;

    if (resto !== Number(cpf[9])) {
        return false;
    }

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(cpf[i]) * (11 - i);
    }

    resto = (soma * 10) % 11;

    if (resto === 10) resto = 0;

    return resto === Number(cpf[10]);
}

// ========================================
// MÁSCARA DE CPF
// ========================================

campoCPF.addEventListener("input", () => {
    let valor = campoCPF.value.replace(/\D/g, "").slice(0, 11);

    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    campoCPF.value = valor;
});

// ========================================
// MÁSCARA DE TELEFONE
// ========================================

campoTelefone.addEventListener("input", () => {
    let valor = campoTelefone.value.replace(/\D/g, "").slice(0, 11);

    if (valor.length > 10) {
        valor = valor.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
    } else if (valor.length > 6) {
        valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3");
    } else if (valor.length > 2) {
        valor = valor.replace(/^(\d{2})(\d+)$/, "($1) $2");
    }

    campoTelefone.value = valor;
});

// ========================================
// CADASTRAR E ATUALIZAR ALUNO
// ========================================

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = campoId.value;

    const nome = campoNome.value.trim();
    const cpf = campoCPF.value.trim();
    const telefone = campoTelefone.value.trim();
    const email = campoEmail.value.trim();
    const plano = campoPlano.value;
    const status = campoStatus.value;

    // Validação dos campos
    if (!nome || !cpf || !telefone || !email || !plano) {
        mostrarMensagem("Preencha todos os campos!", "erro");
        return;
    }

    if (nome.length < 3) {
        mostrarMensagem("Digite um nome válido!", "erro");
        return;
    }

    if (!validarCPF(cpf)) {
        mostrarMensagem("CPF inválido!", "erro");
        return;
    }

    if (telefone.replace(/\D/g, "").length < 10) {
        mostrarMensagem("Digite um telefone válido!", "erro");
        return;
    }

    // Verificar CPF duplicado
    const cpfExistente = alunos.find(aluno =>
        aluno.cpf === cpf && aluno.id !== id
    );

    if (cpfExistente) {
        mostrarMensagem("Este CPF já está cadastrado!", "erro");
        return;
    }

    // Verificar e-mail duplicado
    const emailExistente = alunos.find(aluno =>
        aluno.email.toLowerCase() === email.toLowerCase()
        && aluno.id !== id
    );

    if (emailExistente) {
        mostrarMensagem("Este e-mail já está cadastrado!", "erro");
        return;
    }

    const dadosAluno = {
        id: id || String(Date.now()),
        nome,
        cpf,
        telefone,
        email,
        plano,
        status
    };

    if (id) {
        // UPDATE
        const indice = alunos.findIndex(aluno => aluno.id === id);

        if (indice === -1) {
            mostrarMensagem("Aluno não encontrado!", "erro");
            return;
        }

        alunos[indice] = dadosAluno;

        mostrarMensagem("Aluno atualizado com sucesso!");

    } else {
        // CREATE
        alunos.push(dadosAluno);

        mostrarMensagem("Aluno cadastrado com sucesso!");
    }

    salvarDados();
    atualizarSistema();
    limparFormulario();
});

// ========================================
// LISTAR ALUNOS
// ========================================

function listarAlunos(dados = alunos) {
    lista.innerHTML = "";

    const mensagemVazia = document.getElementById("mensagemVazia");

    if (dados.length === 0) {
        mensagemVazia.style.display = "block";

        if (alunos.length > 0) {
            mensagemVazia.textContent = "Nenhum aluno encontrado na pesquisa.";
        } else {
            mensagemVazia.textContent = "Nenhum aluno cadastrado ainda.";
        }

        return;
    }

    mensagemVazia.style.display = "none";

    dados.forEach(aluno => {
        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = aluno.nome;

        const cpf = document.createElement("td");
        cpf.textContent = aluno.cpf;

        const telefone = document.createElement("td");
        telefone.textContent = aluno.telefone;

        const plano = document.createElement("td");
        plano.textContent = aluno.plano;

        const status = document.createElement("td");
        const etiqueta = document.createElement("span");

        etiqueta.textContent = aluno.status;
        etiqueta.className = "status " +
            (aluno.status === "Ativo" ? "ativo" : "inativo");

        status.appendChild(etiqueta);

        const acoes = document.createElement("td");
        acoes.className = "action-buttons";

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "btn-edit";
        botaoEditar.dataset.acao = "editar";
        botaoEditar.dataset.id = aluno.id;

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "btn-delete";
        botaoExcluir.dataset.acao = "excluir";
        botaoExcluir.dataset.id = aluno.id;

        acoes.appendChild(botaoEditar);
        acoes.appendChild(botaoExcluir);

        linha.append(nome, cpf, telefone, plano, status, acoes);

        lista.appendChild(linha);
    });
}

// ========================================
// PESQUISAR ALUNOS
// ========================================

pesquisa.addEventListener("input", function() {
    const termo = pesquisa.value.toLowerCase().trim();

    const resultado = alunos.filter(aluno =>
        aluno.nome.toLowerCase().includes(termo) ||
        aluno.cpf.includes(termo)
    );

    listarAlunos(resultado);
});

// ========================================
// EDITAR E EXCLUIR ALUNOS
// ========================================

lista.addEventListener("click", function(event) {
    const botao = event.target.closest("button");

    if (!botao) return;

    const id = botao.dataset.id;
    const acao = botao.dataset.acao;

    if (acao === "editar") {
        editarAluno(id);
    }

    if (acao === "excluir") {
        excluirAluno(id);
    }
});

// ========================================
// EDITAR ALUNO
// ========================================

function editarAluno(id) {
    const aluno = alunos.find(aluno => aluno.id === id);

    if (!aluno) {
        mostrarMensagem("Aluno não encontrado!", "erro");
        return;
    }

    campoId.value = aluno.id;
    campoNome.value = aluno.nome;
    campoCPF.value = aluno.cpf;
    campoTelefone.value = aluno.telefone;
    campoEmail.value = aluno.email;
    campoPlano.value = aluno.plano;
    campoStatus.value = aluno.status;

    tituloFormulario.textContent = "Editar aluno";

    btnSalvar.textContent = "Salvar alterações";
    btnCancelar.hidden = false;

    document.getElementById("cadastro").scrollIntoView({
        behavior: "smooth"
    });
}

// ========================================
// EXCLUIR ALUNO
// ========================================

function excluirAluno(id) {
    const aluno = alunos.find(aluno => aluno.id === id);

    if (!aluno) {
        mostrarMensagem("Aluno não encontrado!", "erro");
        return;
    }

    const confirmar = confirm(
        `Deseja realmente excluir o aluno ${aluno.nome}?`
    );

    if (!confirmar) return;

    alunos = alunos.filter(aluno => aluno.id !== id);

    salvarDados();
    atualizarSistema();
    mostrarMensagem("Aluno excluído com sucesso!");

    if (campoId.value === id) {
        limparFormulario();
    }
}

// ========================================
// LIMPAR FORMULÁRIO
// ========================================

function limparFormulario() {
    form.reset();

    campoId.value = "";

    tituloFormulario.textContent = "Cadastrar aluno";

    btnSalvar.textContent = "+ Cadastrar aluno";
    btnCancelar.hidden = true;
}

// ========================================
// BOTÃO CANCELAR EDIÇÃO
// ========================================

btnCancelar.addEventListener("click", limparFormulario);

// ========================================
// ATUALIZAR DASHBOARD
// ========================================

function atualizarDashboard() {
    const total = alunos.length;

    const ativos = alunos.filter(aluno =>
        aluno.status === "Ativo"
    ).length;

    const inativos = alunos.filter(aluno =>
        aluno.status === "Inativo"
    ).length;

    document.getElementById("totalAlunos").textContent = total;

    document.getElementById("alunosAtivos").textContent = ativos;

    document.getElementById("alunosInativos").textContent = inativos;
}

// ========================================
// ATUALIZAR SISTEMA
// ========================================

function atualizarSistema() {
    atualizarDashboard();
    listarAlunos();
}

// ========================================
// INICIALIZAÇÃO
// ========================================

atualizarSistema();
