// SleeveUp: preview a Magic card in different sleeve colors.
// Needs js/sleeves.js (SLEEVE_BRANDS) and js/scryfall.js (Scryfall) loaded first.

const DEFAULT_CARD = { imageUrl: 'images/default-card.png', name: 'Command Tower' };

// Lucide "external-link" icon (lucide.dev, ISC license), used after "View on Scryfall".
const EXTERNAL_LINK_ICON = '<svg class="icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';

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
    sleeveLink: document.getElementById('sleeve-link'),
    sleeveName: document.getElementById('sleeve-name'),
    sleeveModel: document.getElementById('sleeve-model'),
    brandTabs: document.getElementById('brand-tabs'),
    modelToggle: document.getElementById('model-toggle'),
    colorGrid: document.getElementById('color-grid')
};

const firstBrandId = Object.keys(SLEEVE_BRANDS)[0];
const state = {
    brandId: firstBrandId,
    // The last model picked in each brand, and the last color picked in each model,
    // so switching away and back keeps your choice.
    modelIds: Object.fromEntries(
        Object.entries(SLEEVE_BRANDS).map(([brandId, brand]) => [brandId, Object.keys(brand.models)[0]])
    ),
    sleeveIds: {},
    setCodeFromLastResult: false,
    searchController: null
};

const currentBrand = () => SLEEVE_BRANDS[state.brandId];
const currentModelId = () => state.modelIds[state.brandId];
const currentModel = () => currentBrand().models[currentModelId()];
const modelKey = () => `${state.brandId}/${currentModelId()}`;

/* ---------- Sleeve colors ---------- */

function getLuminance(hexColor) {
    const channels = hexColor.match(/[0-9a-f]{2}/gi).map(channel => parseInt(channel, 16) / 255);
    const [red, green, blue] = channels.map(channel =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// The preview and the caption under it: sleeve color, then brand and model, linking to the
// sleeve's page on the maker's site (or the model's range page if the sleeve has none).
function showSleeve(sleeve) {
    const { cardSleeve, backSleeve, sleeveLink, sleeveName, sleeveModel } = elements;
    cardSleeve.style.setProperty('--sleeve-color', sleeve.color);
    cardSleeve.style.setProperty('--sleeve-inner-color', sleeve.inner || sleeve.color);
    backSleeve.style.setProperty('--sleeve-color', sleeve.color);
    const isSparkle = sleeve.finish === 'sparkle';
    cardSleeve.classList.toggle('is-sparkle', isSparkle);
    backSleeve.classList.toggle('is-sparkle', isSparkle);
    const modelName = `${currentBrand().name} ${currentModel().name}`;
    sleeveName.textContent = sleeve.name;
    sleeveModel.textContent = modelName;
    sleeveLink.href = sleeve.url || currentModel().url;
    sleeveLink.setAttribute('aria-label', `${sleeve.name}, ${modelName}: view on ${currentBrand().name}'s site (opens in a new tab)`);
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
    state.sleeveIds[modelKey()] = tile.sleeve.id;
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
    const model = currentModel();
    const selectedId = state.sleeveIds[modelKey()] || model.defaultId;
    const selected = model.sleeves.find(sleeve => sleeve.id === selectedId) || model.sleeves[0];
    state.sleeveIds[modelKey()] = selected.id;
    elements.colorGrid.replaceChildren(...model.sleeves.map(sleeve => createColorTile(sleeve, sleeve === selected)));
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

/* ---------- Brand and model ---------- */

// A row of radio buttons (brand tabs or model toggle). Arrow keys move between options, wrapping at the ends.
function renderOptionGroup(container, options, selectedId, onSelect) {
    const buttons = options.map(({ id, label, count }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('role', 'radio');
        button.setAttribute('aria-checked', String(id === selectedId));
        button.tabIndex = id === selectedId ? 0 : -1;
        button.dataset.id = id;
        button.textContent = label;
        if (count !== undefined) {
            const countLabel = document.createElement('span');
            countLabel.className = 'count';
            countLabel.textContent = count;
            button.append(' ', countLabel);
        }
        button.addEventListener('click', () => onSelect(id));
        return button;
    });
    container.dataset.count = buttons.length;
    container.replaceChildren(...buttons);
    container.onkeydown = event => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const index = buttons.findIndex(button => button.getAttribute('aria-checked') === 'true');
        const next = buttons[(index + step + buttons.length) % buttons.length];
        onSelect(next.dataset.id, { focus: true });
    };
}

function focusSelected(container) {
    container.querySelector('[aria-checked="true"]')?.focus();
}

function selectModel(modelId, { focus = false } = {}) {
    state.modelIds[state.brandId] = modelId;
    renderModelToggle();
    if (focus) focusSelected(elements.modelToggle);
    renderColorGrid();
}

function renderModelToggle() {
    const options = Object.entries(currentBrand().models)
        .map(([id, model]) => ({ id, label: model.name, count: model.sleeves.length }));
    renderOptionGroup(elements.modelToggle, options, currentModelId(), selectModel);
    elements.modelToggle.setAttribute('aria-label', `${currentBrand().name} models`);
}

function selectBrand(brandId, { focus = false } = {}) {
    state.brandId = brandId;
    renderBrandTabs();
    if (focus) focusSelected(elements.brandTabs);
    renderModelToggle();
    renderColorGrid();
}

function renderBrandTabs() {
    const options = Object.entries(SLEEVE_BRANDS).map(([id, brand]) => ({ id, label: brand.name }));
    renderOptionGroup(elements.brandTabs, options, state.brandId, selectBrand);
}

/* ---------- Card search ---------- */

function showStatus(message = '', { isError = false, link } = {}) {
    const { searchStatus } = elements;
    searchStatus.replaceChildren(message);
    searchStatus.classList.toggle('is-error', isError);
    if (link) {
        const anchor = document.createElement('a');
        anchor.href = link.href;
        anchor.target = '_blank';
        anchor.rel = 'noopener';
        anchor.className = 'external-link';
        anchor.textContent = link.text;
        anchor.insertAdjacentHTML('beforeend', EXTERNAL_LINK_ICON);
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

selectBrand(state.brandId);
