// --- PASSO 1: CONFIGURAÇÃO E SELEÇÃO DE ELEMENTOS ---

// Guardamos a chave da API em uma "caixinha" (constante) para fácil acesso.
// !!! SUBSTITUA 'SUA_CHAVE_DE_API_AQUI' PELA SUA CHAVE REAL !!!
const apiKey = '4e6855dc'; // Exemplo: const apiKey = 'a1b2c3d4';

// Selecionamos os elementos do HTML com os quais vamos trabalhar.
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const resultsContainer = document.getElementById('results-container');


// --- PASSO 2: FUNÇÃO PRINCIPAL DE BUSCA ---

// Criamos uma função "assíncrona" (async). Isso permite que a gente "espere" (await) a resposta da API sem travar o resto do código.
async function searchMovies(query) {
    // Montamos a URL da API com a nossa chave e o termo de busca (query).
    const apiUrl = `https://www.omdbapi.com/?s=${query}&apikey=${apiKey}`;

    // 'try...catch' é um bloco de tratamento de erros. Se algo der errado na busca (ex: sem internet), o 'catch' é executado.
    try {
        // 'fetch' é o comando que faz a "chamada" para a URL, como se fosse o nosso garçom indo para a cozinha.
        // 'await' faz o JavaScript esperar a resposta chegar antes de continuar.
        const response = await fetch(apiUrl);
        const data = await response.json(); // Convertemos a resposta em um formato que o JavaScript entende (JSON).

        // A API da OMDb nos diz se a busca deu certo com a propriedade "Response".
        if (data.Response === "True") {
            displayMovies(data.Search); // Se deu certo, chamamos a função para exibir os filmes. 'data.Search' é a lista de filmes.
        } else {
            displayError(data.Error); // Se deu errado (ex: filme não encontrado), mostramos a mensagem de erro que a API nos deu.
        }
    } catch (error) {
        // Se a chamada 'fetch' falhar (ex: problema de rede), este bloco é executado.
        displayError("Ops, algo deu errado. Tente novamente mais tarde.");
    }
}


// --- PASSO 3: FUNÇÃO PARA EXIBIR OS FILMES NA TELA (VERSÃO MELHORADA) ---

function displayMovies(movies) {
    // Primeiro, limpamos quaisquer resultados anteriores.
    resultsContainer.innerHTML = '';

    // 'forEach' passa por cada filme da lista inicial.
    movies.forEach(async movie => { // Adicionamos 'async' aqui para poder usar 'await' dentro do loop!

        // --- INÍCIO DA NOVA LÓGICA ---
        // Para cada filme, vamos fazer uma nova busca usando seu ID para pegar os detalhes.
        const detailsUrl = `https://www.omdbapi.com/?i=${movie.imdbID}&apikey=${apiKey}`;
        try {
            const detailsResponse = await fetch(detailsUrl);
            const movieDetails = await detailsResponse.json();
            // Agora temos os detalhes completos, incluindo a nota, em 'movieDetails'.

            // --- FIM DA NOVA LÓGICA ---


            // Para cada filme, criamos a 'div' do card.
            const movieCard = document.createElement('div');
            movieCard.classList.add('movie-card');

            // Lidamos com o pôster ausente.
            const poster = movie.Poster === 'N/A' ? 'https://via.placeholder.com/200x300?text=No+Image' : movie.Poster;

            // Verificamos se a nota existe e não é 'N/A'.
            const rating = movieDetails.imdbRating && movieDetails.imdbRating !== 'N/A' 
                ? `<div class="rating-badge"><i class="fas fa-star"></i> ${movieDetails.imdbRating}</div>` 
                : ''; // Se não houver nota, a variável 'rating' fica vazia.

            // Criamos o conteúdo HTML do card, agora incluindo a nota (se existir).
            movieCard.innerHTML = `
                ${rating} 
                <img src="${poster}" alt="Pôster de ${movie.Title}">
                <h3>${movie.Title}</h3>
                <p>${movie.Year}</p>
            `;
            // A variável ${rating} vai inserir o nosso 'crachá' com a nota no topo do card.

            // Adicionamos o card completo ao container.
            resultsContainer.appendChild(movieCard);

        } catch (error) {
            // Se a busca por detalhes de UM filme falhar, podemos registrar o erro sem quebrar a aplicação.
            console.error("Não foi possível buscar detalhes para o filme:", movie.Title);
        }
    });
}

// --- PASSO 4: FUNÇÃO PARA EXIBIR MENSAGENS DE ERRO ---

function displayError(message) {
    // Limpamos o container e exibimos uma única mensagem de erro.
    resultsContainer.innerHTML = `<p class="error-message">${message}</p>`;
}


// --- PASSO 5: "OUVINTE" DE EVENTO DO FORMULÁRIO ---

// Adicionamos um "ouvinte" ao formulário para o evento 'submit' (que acontece quando o botão é clicado ou Enter é pressionado).
searchForm.addEventListener('submit', function(event) {
    // 'event.preventDefault()' impede o comportamento padrão do formulário, que é recarregar a página.
    event.preventDefault();

    // Pegamos o texto que o usuário digitou, removemos espaços em branco inúteis do início e do fim com '.trim()'.
    const query = searchInput.value.trim();

    // Se o usuário digitou algo, chamamos nossa função principal de busca.
    if (query) {
        searchMovies(query);
    }
});