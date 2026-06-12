const charactersGrid = document.getElementById('charactersGrid');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const loadingIndicator = document.getElementById('loading');

let currentPage = 1;
let currentSearch = '';
let currentStatus = '';
let nextUrl = null;

const API_BASE_URL = 'https://rickandmortyapi.com/api/character';

const statusTranslations = {
    'Alive': 'Vivo',
    'Dead': 'Morto',
    'unknown': 'Desconhecido'
};

const speciesTranslations = {
    'Human': 'Humano',
    'Alien': 'Alienígena',
    'Humanoid': 'Humanoide',
    'unknown': 'Desconhecida',
    'Poopybutthole': 'Poopybutthole',
    'Mythological Creature': 'Criatura Mitológica',
    'Animal': 'Animal',
    'Robot': 'Robô',
    'Cronenberg': 'Cronenberg',
    'Disease': 'Doença'
};

async function fetchCharacters(isNewSearch = false) {
    try {
        if (isNewSearch) {
            currentPage = 1;
            charactersGrid.innerHTML = '';
            loadMoreBtn.classList.add('hidden');
        }

        loadingIndicator.classList.remove('hidden');
        loadMoreBtn.disabled = true;

        let url = `${API_BASE_URL}/?page=${currentPage}`;
        if (currentSearch) url += `&name=${currentSearch}`;
        if (currentStatus) url += `&status=${currentStatus}`;

        const response = await fetch(url);
        
        if (response.status === 404) {
            if (isNewSearch) {
                charactersGrid.innerHTML = '<div class="no-results">Nenhum personagem encontrado.</div>';
            }
            nextUrl = null;
            updateLoadMoreButton();
            return;
        }

        const data = await response.json();
        nextUrl = data.info.next;

        renderCharacters(data.results);
        updateLoadMoreButton();
    } catch (error) {
        console.error('Erro ao buscar personagens:', error);
        charactersGrid.innerHTML = '<div class="no-results">Erro ao carregar os dados. Tente novamente mais tarde.</div>';
    } finally {
        loadingIndicator.classList.add('hidden');
        loadMoreBtn.disabled = false;
    }
}

function renderCharacters(characters) {
    characters.forEach(character => {
        const card = document.createElement('div');
        card.className = 'character-card';

        const displayStatus = statusTranslations[character.status] || character.status;
        const displaySpecies = speciesTranslations[character.species] || character.species;

        card.innerHTML = `
            <div class="card-header">
                <img src="${character.image}" alt="${character.name}" loading="lazy">
                <h2 class="character-name">${character.name}</h2>
            </div>
            <div class="card-content">
                <div class="status">
                    <img src="./img/status.svg" class="icon-info" alt="${displayStatus}">
                    <span>${displayStatus}</span>
                </div>
                <div class="info-section">
                    <img src="./img/alien.svg" class="icon-info" alt="${displaySpecies}">
                    <span class="info-value">${displaySpecies}</span>
                </div>
                <div class="info-section">
                    <img src="./img/planeta.svg" class="icon-info" alt="${character.origin.name}">
                    <span class="info-value">${character.origin.name}</span>
                </div>
            </div>
        `;
        charactersGrid.appendChild(card);
    });
}

function updateLoadMoreButton() {
    if (nextUrl) {
        loadMoreBtn.classList.remove('hidden');
    } else {
        loadMoreBtn.classList.add('hidden');
    }
}

loadMoreBtn.addEventListener('click', () => {
    if (nextUrl) {
        currentPage++;
        fetchCharacters(false);
    }
});

let debounceTimer;
searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        currentSearch = e.target.value.trim();
        fetchCharacters(true);
    }, 500);
});

statusFilter.addEventListener('change', (e) => {
    currentStatus = e.target.value;
    fetchCharacters(true);
});

fetchCharacters(true);