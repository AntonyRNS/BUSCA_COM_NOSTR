let posts = [];
let palavraChave = "";
let tags = [];


// Definição do botão de pesquisa.
const botao = document.getElementById("botao-pesquisa");
botao.addEventListener("click", pesquisar);


// Função que faz a busca o termo no input da pesquisa. Caso haja # como primeiro caracter,
// a função irá adicionar a palavra a uma lista de tags.
function pesquisar() {
  const valor = document
    .getElementById("content-pesquisa")
    .value
    .toLowerCase()
    .trim();

  if (valor.startsWith("#")) {
    const tag = valor.replace("#", "");

    if (tag && !tags.includes(tag)) {
      tags.push(tag);
      renderizarTags();
    }
  }
  document.getElementById("content-pesquisa").value = "";
  renderizarPosts();
}




// Faz a preparação do local onde os posts serão exibidos.
function renderizarPosts() {
  const container = document.getElementById("conteudo-principal");
  container.innerHTML = "<h2 class='mb-4'>Postagens</h2>";

  posts.filter(post => {
      const texto = post.content.toLowerCase();

      
      return tags.every(tag => texto.includes(`#${tag}`));
    })
    .forEach(post => exibirPosts(post));
}


function destacarTags(texto) {
  return texto.replace(
    /#(\w+)/g,
    `<span class="tag text-primary fw-bold"
           style="cursor:pointer"
           data-tag="$1">#$1</span>`
  );
}


// Através dos dados obtidos em renderizarPosts, essa função cria o "card" para exibição do conteúdo.
function exibirPosts(dados) {
  const container = document.getElementById("conteudo-principal");

  const post = document.createElement("div");
  post.className = "card mb-3 shadow-sm";

  const body = document.createElement("div");
  body.className = "card-body";

  const autor = document.createElement("small");
  autor.className = "text-muted d-block mb-2";
  autor.innerText = `Pubkey: ${dados.pubkey}`;

  const conteudo = document.createElement("p");
  conteudo.className = "card-text";
  conteudo.innerHTML = destacarTags(dados.content);

  body.appendChild(autor);
  body.appendChild(conteudo);
  post.appendChild(body);
  container.appendChild(post);
}


// Torna as tags clicáveis, evita repetição de tags, apenas chamando as funções se a "tag" for inédita.
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("tag")) {
    const tag = e.target.dataset.tag.toLowerCase();

    if (!tags.includes(tag)) {
      tags.push(tag);
      renderizarTags();
      renderizarPosts();
    }
  }
});


// Faz a requisição no relay.

function leitorEventos() {
  const uri = "wss://relay.damus.io";
  const ws = new WebSocket(uri);

  ws.onopen = () => {
    const req = [
      "REQ",
      "sub_1",
      {
        kinds: [1],
        limit: 20
      }
    ];
    ws.send(JSON.stringify(req));
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data[0] === "EVENT") {
      const evento = data[2];

      posts.unshift(evento);
      renderizarPosts();
    }

    else if (data[0] === "EOSE") {
      ws.close();
    }
  };

  ws.onerror = (err) => {
    console.error("Erro no WebSocket:", err);
  };
}




// Renderiza as tags na sidebar, também há a opção de remover a tag clicando nela.
function renderizarTags() {
  const ul = document.getElementById("lista-tags");
  ul.innerHTML = "";

  tags.forEach((tag, index) => {
    const li = document.createElement("li");
    li.className = "list-inline-item badge bg-primary me-1";
    li.style.cursor = "pointer";
    li.innerText = `#${tag}   x`;

    li.addEventListener("click", () => {
      removerTag(index);
    });

    ul.appendChild(li);
  });
}

function removerTag(index) {
  tags.splice(index, 1);
  renderizarTags();
  renderizarPosts();
}


leitorEventos();

