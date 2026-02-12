import { Editor } from "https://esm.sh/@tiptap/core";
import StarterKit from "https://esm.sh/@tiptap/starter-kit";
import { TextAlign } from "https://esm.sh/@tiptap/extension-text-align";
import { Placeholder } from "https://esm.sh/@tiptap/extension-placeholder";

let currentEditingId = null;

const clientes = [
  {
    nome: "João da Silva",
    data_termo: "01/02/2025",
    cpf: "111.111.111-11",
    cidade: "São Paulo/SP",
    valor: "R$ 1.500,00",
    nome_nubente_1: "Fulano de Tal",
    nome_nubente_2: "Fulana de Tal",
    telefone: "(11) 91234-5678",
    email: "joao.silva@email.com",
    status: "Pago",
    data_pagamento: "05/02/2025",
    forma_pagamento: "PIX",
  },
  {
    nome: "Maria Oliveira",
    cpf: "222.222.222-22",
    cidade: "Curitiba/PR",
    valor: "R$ 3.200,00",
    telefone: "(41) 99876-5432",
    email: "maria.oliveira@email.com",
    status: "Pendente",
    data_termo: "15/03/2025",
    forma_pagamento: "Cartão de Crédito",
  },
  {
    nome: "Carlos Mendes",
    cpf: "333.333.333-33",
    cidade: "Belo Horizonte/MG",
    valor: "R$ 2.750,00",
    telefone: "(31) 99123-4455",
    email: "carlos.mendes@email.com",
    status: "Pago",
    data_termo: "20/01/2025",
    data_pagamento: "22/01/2025",
    forma_pagamento: "Boleto",
  },
  {
    nome: "Fernanda Lima",
    cpf: "444.444.444-44",
    cidade: "Porto Alegre/RS",
    valor: "R$ 4.100,00",
    telefone: "(51) 98888-7777",
    email: "fernanda.lima@email.com",
    status: "Em análise",
    data_termo: "10/04/2025",
    forma_pagamento: "Transferência",
  },
  {
    nome: "Ricardo Alves",
    cpf: "555.555.555-55",
    cidade: "Salvador/BA",
    valor: "R$ 980,00",
    telefone: "(71) 97777-6666",
    email: "ricardo.alves@email.com",
    status: "Cancelado",
    data_termo: "05/05/2025",
    forma_pagamento: "PIX",
  },
  {
    nome: "Patrícia Souza",
    cpf: "666.666.666-66",
    cidade: "Florianópolis/SC",
    valor: "R$ 5.600,00",
    telefone: "(48) 96666-5555",
    email: "patricia.souza@email.com",
    status: "Pago",
    data_termo: "12/06/2025",
    data_pagamento: "12/06/2025",
    forma_pagamento: "Cartão de Débito",
  },
  {
    nome: "Bruno Costa",
    cpf: "777.777.777-77",
    cidade: "Recife/PE",
    valor: "R$ 2.100,00",
    telefone: "(81) 95555-4444",
    email: "bruno.costa@email.com",
    status: "Pendente",
    data_termo: "18/07/2025",
    forma_pagamento: "PIX",
  },
  {
    nome: "Juliana Martins",
    cpf: "888.888.888-88",
    cidade: "Goiânia/GO",
    valor: "R$ 3.450,00",
    telefone: "(62) 94444-3333",
    email: "juliana.martins@email.com",
    status: "Pago",
    data_termo: "22/08/2025",
    data_pagamento: "23/08/2025",
    forma_pagamento: "Boleto",
  },
  {
    nome: "Eduardo Ramos",
    cpf: "999.999.999-99",
    cidade: "Manaus/AM",
    valor: "R$ 1.250,00",
    telefone: "(92) 93333-2222",
    email: "eduardo.ramos@email.com",
    status: "Em análise",
    data_termo: "30/09/2025",
    forma_pagamento: "Cartão de Crédito",
  },
];

const editorConfig = new Editor({
  element: document.querySelector("#editor-config"),
  extensions: [
    StarterKit,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Placeholder.configure({ placeholder: "Crie seu modelo aqui..." }),
  ],
});

const editorFinal = new Editor({
  element: document.querySelector("#editor-final"),
  extensions: [
    StarterKit,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Placeholder.configure({ placeholder: "O texto gerado aparecerá aqui..." }),
  ],
});

window.editorConfig = editorConfig;
window.editorFinal = editorFinal;
window.exec = (editor, cmd) => editor.chain().focus()[cmd]().run();

window.switchView = (view) => {
  document
    .getElementById("view-config")
    .classList.toggle("hidden-view", view !== "config");
  document
    .getElementById("view-generator")
    .classList.toggle("hidden-view", view !== "generator");
  document
    .getElementById("nav-config")
    .classList.toggle("nav-active", view === "config");
  document
    .getElementById("nav-generator")
    .classList.toggle("nav-active", view === "generator");
  if (view === "generator") popularSelectModelos();
};

window.salvarMinuta = () => {
  const titulo = document.getElementById("config-titulo").value || "Sem Título";
  const html = editorConfig.getHTML();
  let banco = JSON.parse(localStorage.getItem("minutas_db") || "[]");

  if (currentEditingId) {
    const idx = banco.findIndex((m) => m.id === currentEditingId);
    banco[idx] = { id: currentEditingId, titulo, html };
  } else {
    banco.push({ id: Date.now(), titulo, html });
  }

  localStorage.setItem("minutas_db", JSON.stringify(banco));
  renderizarListaSidebar();
  novaMinuta();
};

window.renderizarListaSidebar = () => {
  const list = document.getElementById("sidebar-list");
  const banco = JSON.parse(localStorage.getItem("minutas_db") || "[]");
  list.innerHTML = banco
    .map(
      (m) => `
        <button onclick="carregarParaEditar(${m.id})"
            class="w-full text-left p-3 rounded-lg text-xs hover:bg-slate-50 border border-transparent hover:border-slate-100 transition truncate">
            📄 ${m.titulo}
        </button>
    `,
    )
    .join("");
};

window.carregarParaEditar = (id) => {
  const banco = JSON.parse(localStorage.getItem("minutas_db") || "[]");
  const modelo = banco.find((m) => m.id === id);
  if (modelo) {
    currentEditingId = modelo.id;
    document.getElementById("config-titulo").value = modelo.titulo;
    editorConfig.commands.setContent(modelo.html);
    document.getElementById("btn-deletar").classList.remove("hidden");
    switchView("config");
  }
};

window.novaMinuta = () => {
  currentEditingId = null;
  document.getElementById("config-titulo").value = "";
  editorConfig.commands.setContent("");
  document.getElementById("btn-deletar").classList.add("hidden");
};

window.deletarMinuta = () => {
  if (!confirm("Excluir modelo?")) return;
  let banco = JSON.parse(localStorage.getItem("minutas_db") || "[]");
  banco = banco.filter((m) => m.id !== currentEditingId);
  localStorage.setItem("minutas_db", JSON.stringify(banco));
  renderizarListaSidebar();
  novaMinuta();
};

function popularSelectModelos() {
  const select = document.getElementById("gen-modelo");
  const banco = JSON.parse(localStorage.getItem("minutas_db") || "[]");
  select.innerHTML = banco
    .map((m) => `<option value="${m.id}">${m.titulo}</option>`)
    .join("");
}

window.processarGeracao = () => {
  const id = document.getElementById("gen-modelo").value;
  const cliente = clientes[document.getElementById("gen-cliente").value];
  const banco = JSON.parse(localStorage.getItem("minutas_db") || "[]");
  const modelo = banco.find((m) => m.id == id);

  if (!modelo) return alert("Crie um modelo primeiro!");

  let html = modelo.html;
  Object.keys(cliente).forEach((key) => {
    const regex = new RegExp(`#${key}#`, "g");
    html = html.replace(regex, `<strong>${cliente[key]}</strong>`);
  });

  editorFinal.commands.setContent(html);
  console.log(html);
};

renderizarListaSidebar();
