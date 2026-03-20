// ============================================
// GERENCIADOR DE TAREFAS COM LOCALSTORAGE
// ============================================

// Constantes
const STORAGE_KEY = 'tarefas_diarias';
const inputTarefa = document.getElementById('inputTarefa');
const tarefasList = document.getElementById('tarefasList');
const taskCount = document.getElementById('taskCount');
const infoText = document.getElementById('infoText');

// ============================================
// FUNÇÕES PRINCIPAIS
// ============================================

/**
 * Carrega as tarefas do localStorage ao iniciar a página
 */
function carregarTarefas() {
    const tarefasJSON = localStorage.getItem(STORAGE_KEY);
    const tarefas = tarefasJSON ? JSON.parse(tarefasJSON) : [];
    renderizarTarefas(tarefas);
}

/**
 * Adiciona uma nova tarefa à lista
 */
function adicionarTarefa() {
    const valor = inputTarefa.value.trim();

    // Validação
    if (valor === '') {
        mostrarMensagem('Por favor, digite uma tarefa antes de adicionar!', 'erro');
        inputTarefa.focus();
        return;
    }

    if (valor.length < 3) {
        mostrarMensagem('A tarefa deve ter pelo menos 3 caracteres!', 'erro');
        inputTarefa.focus();
        return;
    }

    // Recuperar tarefas existentes
    const tarefasJSON = localStorage.getItem(STORAGE_KEY);
    const tarefas = tarefasJSON ? JSON.parse(tarefasJSON) : [];

    // Criar nova tarefa
    const novaTarefa = {
        id: Date.now(),
        texto: valor,
        concluida: false,
        dataCriacao: new Date().toLocaleDateString('pt-BR')
    };

    // Adicionar à lista
    tarefas.push(novaTarefa);

    // Salvar no localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));

    // Limpar input
    inputTarefa.value = '';
    inputTarefa.focus();

    // Atualizar interface
    renderizarTarefas(tarefas);
    mostrarMensagem('Tarefa adicionada com sucesso! ✓', 'sucesso');
}

/**
 * Remove uma tarefa específica
 * @param {number} id - ID da tarefa a remover
 */
function removerTarefa(id) {
    const tarefasJSON = localStorage.getItem(STORAGE_KEY);
    let tarefas = tarefasJSON ? JSON.parse(tarefasJSON) : [];

    // Filtrar a tarefa removida
    tarefas = tarefas.filter(tarefa => tarefa.id !== id);

    // Salvar no localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));

    // Atualizar interface
    renderizarTarefas(tarefas);
    mostrarMensagem('Tarefa removida com sucesso! ✓', 'sucesso');
}

/**
 * Marca uma tarefa como concluída ou não concluída
 * @param {number} id - ID da tarefa
 */
function alternarConclusao(id) {
    const tarefasJSON = localStorage.getItem(STORAGE_KEY);
    let tarefas = tarefasJSON ? JSON.parse(tarefasJSON) : [];

    // Encontrar e alternar a tarefa
    tarefas = tarefas.map(tarefa => {
        if (tarefa.id === id) {
            return { ...tarefa, concluida: !tarefa.concluida };
        }
        return tarefa;
    });

    // Salvar no localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));

    // Atualizar interface
    renderizarTarefas(tarefas);
}

/**
 * Limpa todas as tarefas com confirmação
 */
function limparTodasTarefas() {
    const tarefasJSON = localStorage.getItem(STORAGE_KEY);
    const tarefas = tarefasJSON ? JSON.parse(tarefasJSON) : [];

    if (tarefas.length === 0) {
        mostrarMensagem('Não há tarefas para limpar!', 'info');
        return;
    }

    // Confirmação
    const confirmacao = confirm(
        `Tem certeza que deseja remover todas as ${tarefas.length} tarefa(s)? Esta ação não pode ser desfeita.`
    );

    if (confirmacao) {
        localStorage.removeItem(STORAGE_KEY);
        renderizarTarefas([]);
        mostrarMensagem('Todas as tarefas foram removidas! 🗑️', 'sucesso');
    }
}

// ============================================
// FUNÇÕES DE RENDERIZAÇÃO
// ============================================

/**
 * Renderiza a lista de tarefas na tela
 * @param {Array} tarefas - Array de tarefas
 */
function renderizarTarefas(tarefas) {
    // Limpar lista
    tarefasList.innerHTML = '';

    // Verificar se há tarefas
    if (tarefas.length === 0) {
        tarefasList.innerHTML = `
            <li class="empty-state">
                <p>Nenhuma tarefa adicionada ainda. Comece agora! 🚀</p>
            </li>
        `;
        taskCount.textContent = '0';
        return;
    }

    // Contar tarefas pendentes
    const tarefasPendentes = tarefas.filter(t => !t.concluida).length;
    taskCount.textContent = tarefasPendentes;

    // Renderizar cada tarefa
    tarefas.forEach(tarefa => {
        const li = document.createElement('li');
        li.className = `task-item ${tarefa.concluida ? 'concluida' : ''}`;
        li.innerHTML = `
            <div class="task-content">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${tarefa.concluida ? 'checked' : ''}
                    onchange="alternarConclusao(${tarefa.id})"
                >
                <div class="task-text">
                    <span class="task-titulo">${escaparHTML(tarefa.texto)}</span>
                    <span class="task-data">${tarefa.dataCriacao}</span>
                </div>
            </div>
            <button 
                class="btn-remover" 
                onclick="removerTarefa(${tarefa.id})"
                title="Remover tarefa"
            >
                ✕
            </button>
        `;
        tarefasList.appendChild(li);
    });
}

/**
 * Exibe mensagens temporárias ao usuário
 * @param {string} mensagem - Texto da mensagem
 * @param {string} tipo - Tipo: 'sucesso', 'erro', 'info'
 */
function mostrarMensagem(mensagem, tipo = 'info') {
    infoText.textContent = mensagem;
    infoText.className = `info-text ${tipo}`;

    // Remover mensagem após 3 segundos
    setTimeout(() => {
        infoText.textContent = '';
        infoText.className = 'info-text';
    }, 3000);
}

/**
 * Escapa caracteres HTML para evitar injeção
 * @param {string} texto - Texto a escapar
 * @returns {string} Texto escapado
 */
function escaparHTML(texto) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return texto.replace(/[&<>"']/g, m => map[m]);
}

// ============================================
// EVENTOS E INICIALIZAÇÃO
// ============================================

/**
 * Permite adicionar tarefa ao pressionar Enter
 */
inputTarefa.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        adicionarTarefa();
    }
});

/**
 * Carrega as tarefas quando a página é carregada
 */
document.addEventListener('DOMContentLoaded', () => {
    carregarTarefas();
    inputTarefa.focus();
});
