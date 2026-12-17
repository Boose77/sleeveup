// Scryfall API client: https://scryfall.com/docs/api
//
// How this follows Scryfall's rules for API users:
// - HTTPS only, with an Accept header on every request. The browser's own User-Agent is left
//   unchanged, as Scryfall asks of browser-based JavaScript.
// - Requests are spaced at least 100 ms apart (Scryfall asks for a 50–100 ms gap, about 10 a second).
// - Each lookup is cached for 24 hours, the minimum Scryfall asks for.
// - Only the fields SleeveUp needs are kept; card data isn't republished or proxied.
// - Card images load from Scryfall's image servers and are shown whole: no cropping, stretching,
//   color changes or overlays, so the artist name and copyright line stay visible.

const Scryfall = (() => {
    const API_ROOT = 'https://api.scryfall.com';
    const MIN_REQUEST_GAP_MS = 100;
    const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
    const CACHE_PREFIX = 'sleeveup:scryfall:v1:';
    const memoryCache = new Map();
    let nextRequestAt = 0;

    class CardLookupError extends Error {
        constructor(message, kind) {
            super(message);
            this.name = 'CardLookupError';
            this.kind = kind;
        }
    }

    function getCacheKey(cardName, setCode) {
        return `${cardName.trim().toLowerCase().replace(/\s+/g, ' ')}|${setCode}`;
    }

    function readCache(key) {
        let entry = memoryCache.get(key);
        if (!entry) {
            try {
                entry = JSON.parse(localStorage.getItem(CACHE_PREFIX + key));
            } catch {
                entry = null;
            }
        }
        if (!entry || Date.now() - entry.savedAt > CACHE_TTL_MS) return null;
        memoryCache.set(key, entry);
        return entry.card;
    }

    function writeCache(key, card) {
        const entry = { savedAt: Date.now(), card };
        memoryCache.set(key, entry);
        try {
            localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
        } catch {
            // Storage can be full or blocked; the in-memory cache still covers this visit.
        }
    }

    function wait(ms, signal) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(resolve, ms);
            signal?.addEventListener('abort', () => {
                clearTimeout(timer);
                reject(new DOMException('Search cancelled', 'AbortError'));
            }, { once: true });
        });
    }

    // Reserve the next request slot so requests never go out closer than MIN_REQUEST_GAP_MS.
    async function waitForRequestSlot(signal) {
        const now = Date.now();
        const delay = Math.max(0, nextRequestAt - now);
        nextRequestAt = Math.max(now, nextRequestAt) + MIN_REQUEST_GAP_MS;
        if (delay) await wait(delay, signal);
    }

    // Double-faced cards keep their images on each face instead of the card itself.
    function getImageUrl(card) {
        const imageUris = card.image_uris || card.card_faces?.find(face => face.image_uris)?.image_uris;
        return imageUris?.large || imageUris?.normal || '';
    }

    function getErrorMessage(response, body, cardName, setCode) {
        if (response.status === 404 && body.type === 'ambiguous') {
            return `More than one card matches "${cardName}". Type more of the name.`;
        }
        if (response.status === 404) {
            return setCode
                ? `No card matching "${cardName}" in set ${setCode.toUpperCase()}.`
                : `No card matching "${cardName}".`;
        }
        if (response.status === 429) return 'Too many searches at once. Wait a moment and try again.';
        return body.details || 'Scryfall returned an error. Try again in a moment.';
    }

    /**
     * Find a card by (fuzzy) name, optionally limited to one set.
     * Resolves to { name, setCode, imageUrl, scryfallUrl }; rejects with CardLookupError,
     * or with an AbortError if `signal` is aborted.
     */
    async function findCard(cardName, setCode = '', { signal } = {}) {
        const set = setCode.trim().toLowerCase();
        const cacheKey = getCacheKey(cardName, set);
        const cached = readCache(cacheKey);
        if (cached) return cached;

        await waitForRequestSlot(signal);

        const params = new URLSearchParams({ fuzzy: cardName });
        if (set) params.set('set', set);

        let response;
        try {
            response = await fetch(`${API_ROOT}/cards/named?${params}`, {
                signal,
                headers: { Accept: 'application/json' }
            });
        } catch (error) {
            if (error.name === 'AbortError') throw error;
            throw new CardLookupError("Can't reach Scryfall. Check your connection and try again.", 'network');
        }

        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new CardLookupError(getErrorMessage(response, body, cardName, set), `http-${response.status}`);
        }

        const imageUrl = getImageUrl(body);
        if (!imageUrl) throw new CardLookupError(`Scryfall has no image for ${body.name}.`, 'no-image');

        const card = {
            name: body.name,
            setCode: body.set,
            imageUrl,
            scryfallUrl: body.scryfall_uri
        };
        writeCache(cacheKey, card);
        return card;
    }

    return { findCard, CardLookupError };
})();
