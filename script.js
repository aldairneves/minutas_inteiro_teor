import { Editor } from 'https://esm.sh/@tiptap/core'
import StarterKit from 'https://esm.sh/@tiptap/starter-kit'
import { TextAlign } from 'https://esm.sh/@tiptap/extension-text-align'
import { Placeholder } from 'https://esm.sh/@tiptap/extension-placeholder'

let currentEditingId = null;

const clientes = [
    { nome: "João da Silva", data_termo: "01/02/2025", cpf: "123.456.789-00", cidade: "São Paulo/SP", valor: "R$ 1.500,00", nome_nubente_1: "Fulano de Tal", nome_nubente_2: "Fulana de tal" },
    { nome: "Maria Oliveira", cpf_cliente: "987.654.321-11", cidade: "Curitiba/PR", valor: "R$ 3.200,00" }
];

const editorConfig = new Editor({
    element: document.querySelector('#editor-config'),
    extensions: [
        StarterKit,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Placeholder.configure({ placeholder: 'Crie seu modelo aqui...' })
    ]
});

const editorFinal = new Editor({
    element: document.querySelector('#editor-final'),
    extensions: [
        StarterKit,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Placeholder.configure({ placeholder: 'O texto gerado aparecerá aqui...' })
    ]
});

window.editorConfig = editorConfig;
window.editorFinal = editorFinal;
window.exec = (editor, cmd) => editor.chain().focus()[cmd]().run();

window.switchView = (view) => {
    document.getElementById('view-config').classList.toggle('hidden-view', view !== 'config');
    document.getElementById('view-generator').classList.toggle('hidden-view', view !== 'generator');
    document.getElementById('nav-config').classList.toggle('nav-active', view === 'config');
    document.getElementById('nav-generator').classList.toggle('nav-active', view === 'generator');
    if (view === 'generator') popularSelectModelos();
};

window.salvarMinuta = () => {
    const titulo = document.getElementById('config-titulo').value || 'Sem Título';
    const html = editorConfig.getHTML();
    let banco = JSON.parse(localStorage.getItem('minutas_db') || '[]');

    if (currentEditingId) {
        const idx = banco.findIndex(m => m.id === currentEditingId);
        banco[idx] = { id: currentEditingId, titulo, html };
    } else {
        banco.push({ id: Date.now(), titulo, html });
    }

    localStorage.setItem('minutas_db', JSON.stringify(banco));
    renderizarListaSidebar();
    novaMinuta();
};

window.renderizarListaSidebar = () => {
    const list = document.getElementById('sidebar-list');
    const banco = JSON.parse(localStorage.getItem('minutas_db') || '[]');
    list.innerHTML = banco.map(m => `
        <button onclick="carregarParaEditar(${m.id})"
            class="w-full text-left p-3 rounded-lg text-xs hover:bg-slate-50 border border-transparent hover:border-slate-100 transition truncate">
            📄 ${m.titulo}
        </button>
    `).join('');
};

window.carregarParaEditar = (id) => {
    const banco = JSON.parse(localStorage.getItem('minutas_db') || '[]');
    const modelo = banco.find(m => m.id === id);
    if (modelo) {
        currentEditingId = modelo.id;
        document.getElementById('config-titulo').value = modelo.titulo;
        editorConfig.commands.setContent(modelo.html);
        document.getElementById('btn-deletar').classList.remove('hidden');
        switchView('config');
    }
};

window.novaMinuta = () => {
    currentEditingId = null;
    document.getElementById('config-titulo').value = '';
    editorConfig.commands.setContent('');
    document.getElementById('btn-deletar').classList.add('hidden');
};

window.deletarMinuta = () => {
    if (!confirm("Excluir modelo?")) return;
    let banco = JSON.parse(localStorage.getItem('minutas_db') || '[]');
    banco = banco.filter(m => m.id !== currentEditingId);
    localStorage.setItem('minutas_db', JSON.stringify(banco));
    renderizarListaSidebar();
    novaMinuta();
};

function popularSelectModelos() {
    const select = document.getElementById('gen-modelo');
    const banco = JSON.parse(localStorage.getItem('minutas_db') || '[]');
    select.innerHTML = banco.map(m => `<option value="${m.id}">${m.titulo}</option>`).join('');
}

window.processarGeracao = () => {
    const id = document.getElementById('gen-modelo').value;
    const cliente = clientes[document.getElementById('gen-cliente').value];
    const banco = JSON.parse(localStorage.getItem('minutas_db') || '[]');
    const modelo = banco.find(m => m.id == id);

    if (!modelo) return alert("Crie um modelo primeiro!");

    let html = modelo.html;
    Object.keys(cliente).forEach(key => {
        const regex = new RegExp(`#${key}#`, 'g');
        html = html.replace(regex, `<strong>${cliente[key]}</strong>`);
    });

    editorFinal.commands.setContent(html);
    console.log(html);
};


renderizarListaSidebar();
