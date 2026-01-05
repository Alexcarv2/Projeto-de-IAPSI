const API_KEY = "ec1fa2d53674f0f87c6bd9fa7852a471";
const PAIS = "Portugal";

/*FUNÇÃO DE EMBARALHAR*/
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

/*FUNÇÃO FAVORITOS*/
let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

function adicionarFavorito(track) {
    if (!favoritos.some(f => f.nome === track.nome && f.artista === track.artista)) {
        favoritos.push(track);
        localStorage.setItem("favoritos", JSON.stringify(favoritos));
        alert(`"${track.nome}" adicionado aos favoritos!`);
    } else {
        alert(`"${track.nome}" já está nos favoritos.`);
    }
}

/*ADICIONAR EVENTO A BOTÕES*/
function ativarBotaoFavorito(box) {
    const btn = box.querySelector(".favorito-btn");
    if (!btn) return;

    btn.onclick = () => {
        const nome = box.querySelector(".music-name, h3").textContent;
        const artista = box.querySelector(".artista-nome, p").textContent.replace("Artista: ", "");
        const imagem = box.querySelector("img").src;

        adicionarFavorito({ nome, artista, imagem });
        btn.textContent = "❤️ Adicionado";
        btn.disabled = true;
    };
}

/*CARREGAR SUGESTÕES (3) COM IMAGEM DO ÁLBUM*/
async function carregarSugestoes() {
    try {
        const url = `https://ws.audioscrobbler.com/2.0/?method=chart.getTopTracks&api_key=${API_KEY}&format=json&limit=95`;
        const resposta = await fetch(url);
        const dados = await resposta.json();
        const musicBoxes = document.querySelectorAll(".music-box");

        const tracksAleatorias = shuffle(dados.tracks.track).slice(0, 3);

        tracksAleatorias.forEach(async (track, index) => {
            const box = musicBoxes[index];
            if (!box) return;

            /*buscar informacao detalhada para pegar imagem real do álbum*/
            let albumImg = "placeholder.png";
            try {
                const infoRes = await fetch(`https://ws.audioscrobbler.com/2.0/?method=track.getInfo&api_key=${API_KEY}&artist=${encodeURIComponent(track.artist.name)}&track=${encodeURIComponent(track.name)}&format=json`);
                const infoData = await infoRes.json();
                albumImg = infoData.track?.album?.image?.[3]["#text"] || track.image?.[2]?.["#text"] || "placeholder.png";
            } catch {
                albumImg = track.image?.[2]?.["#text"] || "placeholder.png";
            }

            box.querySelector("img").src = albumImg;
            box.querySelector(".music-name").textContent = track.name;
            box.querySelector(".artista-nome").textContent = track.artist.name;

            ativarBotaoFavorito(box);

            const btnFavorito = box.querySelector(".favorito-btn");
            box.addEventListener("click", (e) => {
                if (e.target === btnFavorito) return;
                const musica = {
                    nome: track.name,
                    artista: track.artist.name,
                    imagem: albumImg,
                    album: track.album?.title || "Desconhecido"
                };
                localStorage.setItem("musicaSelecionada", JSON.stringify(musica));
                window.location.href = "detalhes.html";
            });
        });
    } catch (err) {
        console.error("Erro ao carregar sugestões:", err);
    }
}

/*CARREGAR TOP 10 COM IMAGEM DO ÁLBUM*/
async function carregarTop10() {
    try {
        const url = `https://ws.audioscrobbler.com/2.0/?method=geo.getTopTracks&country=${PAIS}&api_key=${API_KEY}&format=json&limit=95`;
        const resposta = await fetch(url);
        const dados = await resposta.json();
        const cards = document.querySelectorAll(".music-card");

        const tracksAleatorias = shuffle(dados.tracks.track).slice(0, 10);

        tracksAleatorias.forEach(async (track, index) => {
            const card = cards[index];
            if (!card) return;

            card.querySelector("h3").textContent = track.name;
            card.querySelector("p").textContent = "Artista: " + track.artist.name;

            // buscar info detalhada para pegar imagem real do álbum
            let albumImg = "placeholder.png";
            try {
                const infoRes = await fetch(`https://ws.audioscrobbler.com/2.0/?method=track.getInfo&api_key=${API_KEY}&artist=${encodeURIComponent(track.artist.name)}&track=${encodeURIComponent(track.name)}&format=json`);
                const infoData = await infoRes.json();
                albumImg = infoData.track?.album?.image?.[3]["#text"] || track.image?.[2]?.["#text"] || "placeholder.png";
            } catch {
                albumImg = track.image?.[2]?.["#text"] || "placeholder.png";
            }

            card.querySelector("img").src = albumImg;

            ativarBotaoFavorito(card);

            const btnFavorito = card.querySelector(".favorito-btn");
            card.addEventListener("click", (e) => {
                if (e.target === btnFavorito) return;
                const musica = {
                    nome: track.name,
                    artista: track.artist.name,
                    imagem: albumImg,
                    album: track.album?.title || "Desconhecido"
                };
                localStorage.setItem("musicaSelecionada", JSON.stringify(musica));
                window.location.href = "detalhes.html";
            });
        });
    } catch (err) {
        console.error("Erro ao carregar Top 10:", err);
    }
}

/*PESQUISA*/
function ativarPesquisa() {
    const searchBar = document.querySelector(".search-bar");
    if (!searchBar) return;

    searchBar.addEventListener("input", async () => {
        const query = searchBar.value.trim();
        if (!query) return;

        try {
            const url = `https://ws.audioscrobbler.com/2.0/?method=track.search&track=${query}&api_key=${API_KEY}&format=json&limit=3`;
            const resposta = await fetch(url);
            const dados = await resposta.json();

            const musicBoxes = document.querySelectorAll(".music-box");

            musicBoxes.forEach((box, index) => {
                const track = dados.results.trackmatches.track[index];
                if (!track) return; // evita erro se não houver resultado

                // Atualiza a imagem, nome e artista
                box.querySelector("img").src = track.image?.[2]["#text"] || "placeholder.png";
                box.querySelector(".music-name").textContent = track.name;
                box.querySelector(".artista-nome").textContent = track.artist;

                // Mantém a função de favorito funcionando
                ativarBotaoFavorito(box);
            });
        } catch (err) {
            console.error("Erro na pesquisa:", err);
        }
    });
}

/*INICIALIZAR*/
document.addEventListener("DOMContentLoaded", () => {
    carregarSugestoes().then(() => adicionarEventosDetalhes());
    carregarTop10().then(() => adicionarEventosDetalhes());
    ativarPesquisa();
});

const imagem = document.getElementById("imagem");
if (imagem) {
    const imgOriginal = "img1.png";
    const imgHover = "img2.png";

    imagem.addEventListener("mouseenter", () => {
        imagem.src = imgHover;
    });

    imagem.addEventListener("mouseleave", () => {
        imagem.src = imgOriginal;
    });
}

function adicionarEventosDetalhes() {
    const musicBoxes = document.querySelectorAll(".music-box, .music-card");

    musicBoxes.forEach(box => {
        const btnFavorito = box.querySelector(".favorito-btn");
        
        box.addEventListener("click", (e) => {
            if (e.target === btnFavorito) return;

            const nomeEl = box.querySelector(".music-name") || box.querySelector("h3");
            const artistaEl = box.querySelector(".artista-nome") || box.querySelector("p");

            const nome = nomeEl?.textContent || "";
            let artista = artistaEl?.textContent || "";
            artista = artista.replace("Artista: ", "");

            const imagem = box.querySelector("img")?.src || "";

            const musica = { nome, artista, imagem };
            localStorage.setItem("musicaSelecionada", JSON.stringify(musica));

            window.location.href = "detalhes.html";
        });
    });
}






