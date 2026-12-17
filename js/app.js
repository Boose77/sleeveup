// SleeveUp: preview a Magic card in different Dragon Shield sleeve colors.
// Needs js/sleeves.js (SLEEVE_RANGES) and js/scryfall.js (Scryfall) loaded first.

const DEFAULT_CARD = { imageUrl: 'images/default-card.png', name: 'Command Tower' };

const elements = {
    searchForm: document.getElementById('search-form'),
    cardNameInput: document.getElementById('card-name'),
    setCodeInput: document.getElementById('set-code'),
    searchButton: document.getElementById('search-button'),
    searchStatus: document.getElementById('search-status'),
    resetCardButton: document.getElementById('reset-card'),
    cardImage: document.getElementById('card-image'),
    cardSleeve: document.querySelector('.card-sleeve'),
    backSleeve: document.querySelector('.back-sleeve'),
    sleeveName: document.getElementById('sleeve-name'),
    sleeveRange: document.getElementById('sleeve-range'),
    rangeToggle: document.getElementById('range-toggle'),
    colorGrid: document.getElementById('color-grid')
};
const rangeButtons = Array.from(elements.rangeToggle.querySelectorAll('[role="radio"]'));

const state = {
    rangeId: 'matte',
    // The last color picked in each range, so switching ranges and back keeps your choice.
    selectedSleeveIds: Object.fromEntries(
        Object.entries(SLEEVE_RANGES).map(([rangeId, range]) => [rangeId, range.defaultId])
    ),
    setCodeFromLastResult: false,
    searchController: null
};

/* ---------- Sleeve colors ---------- */

function getLuminance(hexColor) {
    const channels = hexColor.match(/[0-9a-f]{2}/gi).map(channel => parseInt(channel, 16) / 255);
    const [red, green, blue] = channels.map(channel =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function showSleeve(sleeve) {
    const { cardSleeve, backSleeve, sleeveName, sleeveRange } = elements;
    cardSleeve.style.setProperty('--sleeve-color', sleeve.color);
    cardSleeve.style.setProperty('--sleeve-inner-color', sleeve.inner || sleeve.color);
    backSleeve.style.setProperty('--sleeve-color', sleeve.color);
    const isSparkle = sleeve.finish === 'sparkle';
    cardSleeve.classList.toggle('is-sparkle', isSparkle);
    backSleeve.classList.toggle('is-sparkle', isSparkle);
    sleeveName.textContent = sleeve.name;
    sleeveRange.textContent = SLEEVE_RANGES[state.rangeId].name;
}

function selectColorTile(tile, { focus = false } = {}) {
    elements.colorGrid.querySelectorAll('[aria-checked="true"]').forEach(other => {
        other.setAttribute('aria-checked', 'false');
        other.tabIndex = -1;
    });
    tile.setAttribute('aria-checked', 'true');
    tile.tabIndex = 0;
    if (focus) tile.focus();
    tile.scrollIntoView({ block: 'nearest' });
    state.selectedSleeveIds[state.rangeId] = tile.sleeve.id;
    showSleeve(tile.sleeve);
}

function createColorTile(sleeve, isSelected) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'color-tile';
    tile.setAttribute('role', 'radio');
    tile.setAttribute('aria-checked', String(isSelected));
    tile.tabIndex = isSelected ? 0 : -1;
    tile.title = sleeve.name;
    tile.sleeve = sleeve;

    const chip = document.createElement('span');
    chip.className = 'color-chip';
    chip.style.setProperty('--chip-color', sleeve.color);
    if (sleeve.inner) {
        chip.classList.add('is-dual');
        chip.style.setProperty('--chip-inner-color', sleeve.inner);
    }
    // Very dark chips get a faint outline so they don't disappear into the dark tile.
    if (getLuminance(sleeve.color) < 0.02) chip.classList.add('is-dark');
    if (sleeve.finish === 'sparkle') chip.classList.add('is-sparkle');

    const name = document.createElement('span');
    name.className = 'color-name';
    name.textContent = sleeve.name;

    tile.append(chip, name);
    tile.addEventListener('click', () => selectColorTile(tile));
    return tile;
}

function renderColorGrid() {
    const { sleeves } = SLEEVE_RANGES[state.rangeId];
    const selected = sleeves.find(sleeve => sleeve.id === state.selectedSleeveIds[state.rangeId]) || sleeves[0];
    state.selectedSleeveIds[state.rangeId] = selected.id;
    elements.colorGrid.replaceChildren(...sleeves.map(sleeve => createColorTile(sleeve, sleeve === selected)));
    showSleeve(selected);
}

// Arrow keys move through the color grid and apply each color as you go.
elements.colorGrid.addEventListener('keydown', event => {
    const tiles = Array.from(elements.colorGrid.children);
    const index = tiles.indexOf(document.activeElement);
    if (index < 0) return;
    const columns = getComputedStyle(elements.colorGrid).gridTemplateColumns.split(' ').length;
    const moves = {
        ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns,
        Home: -index, End: tiles.length - 1 - index
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const nextIndex = Math.min(tiles.length - 1, Math.max(0, index + moves[event.key]));
    selectColorTile(tiles[nextIndex], { focus: true });
});

/* ---------- Matte / Dual Matte ---------- */

function selectRange(rangeId, { focus = false } = {}) {
    state.rangeId = rangeId;
    rangeButtons.forEach(button => {
        const isSelected = button.dataset.range === rangeId;
        button.setAttribute('aria-checked', String(isSelected));
        button.tabIndex = isSelected ? 0 : -1;
        if (isSelected && focus) button.focus();
    });
    renderColorGrid();
}

rangeButtons.forEach(button => {
    button.querySelector('.count').textContent = SLEEVE_RANGES[button.dataset.range].sleeves.length;
    button.addEventListener('click', () => selectRange(button.dataset.range));
});

// Arrow keys move between ranges, wrapping at either end.
elements.rangeToggle.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = rangeButtons.findIndex(button => button.dataset.range === state.rangeId);
    const next = rangeButtons[(index + step + rangeButtons.length) % rangeButtons.length];
    selectRange(next.dataset.range, { focus: true });
});

/* ---------- Card search ---------- */

function showStatus(message = '', { isError = false, link } = {}) {
    const { searchStatus } = elements;
    searchStatus.replaceChildren(message);
    searchStatus.classList.toggle('is-error', isError);
    if (link) {
        const anchor = document.createElement('a');
        anchor.href = link.href;
        anchor.textContent = link.text;
        anchor.target = '_blank';
        anchor.rel = 'noopener';
        searchStatus.append(' ', anchor);
    }
}

function showCard(card) {
    elements.cardImage.src = card.imageUrl;
    elements.cardImage.alt = card.name;
}

async function searchForCard() {
    const cardName = elements.cardNameInput.value.trim();
    const setCode = elements.setCodeInput.value.trim();
    if (!cardName) {
        showStatus('Enter a card name to search.', { isError: true });
        elements.cardNameInput.focus();
        return;
    }

    state.searchController?.abort();
    const controller = new AbortController();
    state.searchController = controller;
    showStatus('Searching…');
    elements.searchButton.disabled = true;

    try {
        const card = await Scryfall.findCard(cardName, setCode, { signal: controller.signal });
        showCard(card);
        elements.setCodeInput.value = card.setCode.toUpperCase();
        state.setCodeFromLastResult = true;
        showStatus(`${card.name} (${card.setCode.toUpperCase()})`, {
            link: card.scryfallUrl && { href: card.scryfallUrl, text: 'View on Scryfall' }
        });
        elements.resetCardButton.hidden = false;
    } catch (error) {
        if (error.name === 'AbortError') return;
        showStatus(error instanceof Scryfall.CardLookupError ? error.message : 'Something went wrong. Try again.', { isError: true });
    } finally {
        if (state.searchController === controller) elements.searchButton.disabled = false;
    }
}

elements.searchForm.addEventListener('submit', event => {
    event.preventDefault();
    searchForCard();
});

// A set code filled in from the last result shouldn't restrict the next search.
elements.cardNameInput.addEventListener('input', () => {
    if (state.setCodeFromLastResult) {
        elements.setCodeInput.value = '';
        state.setCodeFromLastResult = false;
    }
});

// Set codes are letters and digits only, e.g. MH3, M21, PLST.
elements.setCodeInput.addEventListener('input', () => {
    const { setCodeInput } = elements;
    setCodeInput.value = setCodeInput.value.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase();
    state.setCodeFromLastResult = false;
});

elements.resetCardButton.addEventListener('click', () => {
    state.searchController?.abort();
    showCard(DEFAULT_CARD);
    elements.cardNameInput.value = '';
    elements.setCodeInput.value = '';
    state.setCodeFromLastResult = false;
    showStatus();
    elements.resetCardButton.hidden = true;
    elements.cardNameInput.focus();
});

renderColorGrid();
