const API_KEY = "ec1fa2d53674f0f87c6bd9fa7852a471";
const musicaSelecionada = JSON.parse(localStorage.getItem("musicaSelecionada"));
const container = document.getElementById("detalhes-container");

if (!musicaSelecionada) {
    container.innerHTML = "<p>Nenhuma música selecionada.</p>";
} else {
    async function carregarDetalhes() {
        try {
            //Procurar informações detalhadas da faixa
            const trackUrl = `https://ws.audioscrobbler.com/2.0/?method=track.getInfo&api_key=${API_KEY}&artist=${encodeURIComponent(musicaSelecionada.artista)}&track=${encodeURIComponent(musicaSelecionada.nome)}&format=json`;
            const resposta = await fetch(trackUrl);
            const dados = await resposta.json();

            const track = dados.track || {};
            const nome = track.name || musicaSelecionada.nome;
            const artista = track.artist?.name || musicaSelecionada.artista;
            const artistaImagem = track.artist?.image?.[3]["#text"] || musicaSelecionada.imagem;
            const album = track.album?.title || musicaSelecionada.album || "Álbum desconhecido";
            const albumImagem = track.album?.image?.[3]["#text"] || musicaSelecionada.imagem;

            container.innerHTML = `
                <img src="${albumImagem}" class="card-img-top" alt="${nome}" style="height:300px; object-fit:cover;">
                <div class="card-body text-center">
                    <h3 class="card-title">${nome}</h3>
                    <p class="card-text"><strong>Artista:</strong> ${artista}</p>
                    <img src="${artistaImagem}" alt="${artista}" style="height:120px; width:120px; border-radius:50%; object-fit:cover; margin-bottom:15px;">
                    <p class="card-text"><strong>Álbum:</strong> ${album}</p>
                    <img src="${albumImagem}" alt="Álbum" style="height:200px; object-fit:cover; margin-bottom:15px;">
                    <button id="favoritar-btn" class="btn btn-sm btn-outline-warning mt-3">❤️ Adicionar aos Favoritos</button>
                </div>
            `;

            // Botao bootstrap: adicionar música aos favoritos
            document.getElementById("favoritar-btn")?.addEventListener("click", () => {
                // Pegar favoritos do localStorage
                let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

                // Verificar se a musica já está nos favoritos
                const existe = favoritos.some(m => m.nome === nome && m.artista === artista);
                if (existe) {
                    alert("Esta música já está nos favoritos!");
                    return;
                }

                // Adicionar música aos favoritos
                favoritos.push({ nome, artista, imagem: albumImagem, artistaImagem, album });
                localStorage.setItem("favoritos", JSON.stringify(favoritos));
                alert("Música adicionada aos favoritos!");
            });

        } catch (err) {
            console.error("Erro ao carregar detalhes da música:", err);
            container.innerHTML = "<p>Erro ao carregar detalhes da música.</p>";
        }
    }

    carregarDetalhes();
}

