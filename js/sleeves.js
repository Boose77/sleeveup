// Sleeve colors shown in the picker, grouped by brand, then model.
// Sampled from each maker's product photos (December 2026), so they're close but not exact.
//
// Each sleeve: `color` is the back of the sleeve. Two-color sleeves (Dual Matte) also have an
// `inner` color: the front, which frames the card. Single-color sleeves use `color` for both sides.
// `finish: 'sparkle'` adds a glitter effect (Dragon Shield Matte Sparkles).
// Within a model, sleeves are sorted by color, neutrals first.
// The brand and model toggles are built from this list, so adding a brand or model needs no other change.

const SLEEVE_BRANDS = {
    'dragon-shield': {
        name: 'Dragon Shield',
        models: {
            matte: {
                name: 'Matte',
                defaultId: 'magenta',
                sleeves: [
                    { id: 'black', name: 'Black', color: '#020201' },
                    { id: 'jet', name: 'Jet', color: '#12110e' },
                    { id: 'silver', name: 'Silver', color: '#8e8f91' },
                    { id: 'white', name: 'White', color: '#d8d9d5' },
                    { id: 'ivory', name: 'Ivory', color: '#fbf2d1' },
                    { id: 'yellow', name: 'Yellow', color: '#d9b44a' },
                    { id: 'gold', name: 'Gold', color: '#82620f' },
                    { id: 'orange', name: 'Orange', color: '#d06d18' },
                    { id: 'copper', name: 'Copper', color: '#843b08' },
                    { id: 'amber', name: 'Amber', color: '#cf6624', finish: 'sparkle' },
                    { id: 'ruby', name: 'Ruby', color: '#a21d25' },
                    { id: 'crimson', name: 'Crimson', color: '#a21d25' },
                    { id: 'blood-red', name: 'Blood Red', color: '#77212e' },
                    { id: 'pink', name: 'Pink', color: '#cf8ea4' },
                    { id: 'pink-diamond', name: 'Pink Diamond', color: '#c94074' },
                    { id: 'pink-sapphire', name: 'Pink Sapphire', color: '#9e1c5e', finish: 'sparkle' },
                    { id: 'magenta', name: 'Magenta', color: '#9e0557' },
                    { id: 'amethyst', name: 'Amethyst', color: '#5a396a', finish: 'sparkle' },
                    { id: 'purple', name: 'Purple', color: '#462777' },
                    { id: 'blue', name: 'Blue', color: '#093673' },
                    { id: 'midnight-blue', name: 'Midnight Blue', color: '#041d3b' },
                    { id: 'sapphire', name: 'Sapphire', color: '#0979af' },
                    { id: 'amazonite', name: 'Amazonite', color: '#0e5f78', finish: 'sparkle' },
                    { id: 'turquoise', name: 'Turquoise', color: '#07889d' },
                    { id: 'petrol', name: 'Petrol', color: '#085b61' },
                    { id: 'mint', name: 'Mint', color: '#48a49a' },
                    { id: 'aurora', name: 'Aurora', color: '#088e72' },
                    { id: 'green', name: 'Green', color: '#086332' },
                    { id: 'emerald', name: 'Emerald', color: '#086331' },
                    { id: 'apple-green', name: 'Apple Green', color: '#078c37' },
                    { id: 'forest-green', name: 'Forest Green', color: '#35583b' },
                ]
            },
            'non-glare': {
                name: 'Non-Glare',
                defaultId: 'black',
                sleeves: [
                    { id: 'black', name: 'Black', color: '#0f0f0f' },
                    { id: 'blood-red', name: 'Blood Red', color: '#7b2430' },
                    { id: 'blue', name: 'Blue', color: '#243a72' },
                    { id: 'forest-green', name: 'Forest Green', color: '#345a3b' },
                ]
            },
            dual: {
                name: 'Dual Matte',
                defaultId: 'justice',
                sleeves: [
                    { id: 'black-gold', name: 'Black & Gold', color: '#2b2b29', inner: '#ad9766' },
                    { id: 'crypt', name: 'Crypt', color: '#9f9b90', inner: '#151514' },
                    { id: 'justice', name: 'Justice', color: '#b3b3b3', inner: '#141413' },
                    { id: 'eucalyptus', name: 'Eucalyptus', color: '#b5e1c6', inner: '#151514' },
                    { id: 'orchid', name: 'Orchid', color: '#dac1e1', inner: '#151514' },
                    { id: 'blossom', name: 'Blossom', color: '#fadceb', inner: '#161615' },
                    { id: 'snow', name: 'Snow', color: '#fefefc', inner: '#151514' },
                    { id: 'valor', name: 'Valor', color: '#fef6d9', inner: '#151514' },
                    { id: 'lightning', name: 'Lightning', color: '#f3e335', inner: '#151514' },
                    { id: 'yellow-silver', name: 'Yellow & Silver', color: '#fde910', inner: '#bdbbbc' },
                    { id: 'truth', name: 'Truth', color: '#988962', inner: '#151514' },
                    { id: 'ember', name: 'Ember', color: '#e7511b', inner: '#151513' },
                    { id: 'peach', name: 'Peach', color: '#f89695', inner: '#161614' },
                    { id: 'crimson-silver', name: 'Crimson & Silver', color: '#ca303a', inner: '#bcbabb' },
                    { id: 'fury', name: 'Fury', color: '#dc1649', inner: '#151513' },
                    { id: 'pomegranate-gold', name: 'Pomegranate & Gold', color: '#af556e', inner: '#b79f6a' },
                    { id: 'wraith', name: 'Wraith', color: '#953271', inner: '#151513' },
                    { id: 'soul', name: 'Soul', color: '#563f76', inner: '#0c0b0b' },
                    { id: 'nebula-silver', name: 'Nebula & Silver', color: '#886cb5', inner: '#bdbbbc' },
                    { id: 'soul-petrol', name: 'Soul & Petrol', color: '#533e75', inner: '#1a7f87' },
                    { id: 'wisdom', name: 'Wisdom', color: '#135aaa', inner: '#151513' },
                    { id: 'lagoon', name: 'Lagoon', color: '#6b9fc8', inner: '#151514' },
                    { id: 'cobalt-silver', name: 'Cobalt & Silver', color: '#146998', inner: '#b0b0b0' },
                    { id: 'sky-blue-silver', name: 'Sky Blue & Silver', color: '#149dca', inner: '#bdbbbc' },
                    { id: 'glacier', name: 'Glacier', color: '#14a7ba', inner: '#151513' },
                    { id: 'power-copper', name: 'Power & Copper', color: '#157e6f', inner: '#995a3b' },
                    { id: 'power', name: 'Power', color: '#136559', inner: '#0c0b0b' },
                    { id: 'might', name: 'Might', color: '#0e7149', inner: '#191917' },
                    { id: 'apple-green-silver', name: 'Apple Green & Silver', color: '#1baf4f', inner: '#bcbabb' },
                    { id: 'gooseberry', name: 'Gooseberry', color: '#d1e7b6', inner: '#161615' },
                ]
            },
            classic: {
                name: 'Classic',
                defaultId: 'black',
                sleeves: [
                    { id: 'black', name: 'Black', color: '#101010' },
                    { id: 'white', name: 'White', color: '#d8d9d6' },
                    { id: 'copper', name: 'Copper', color: '#7e4516' },
                    { id: 'tangerine', name: 'Tangerine', color: '#ba5323' },
                    { id: 'crimson', name: 'Crimson', color: '#ad2830' },
                    { id: 'blue', name: 'Blue', color: '#104269' },
                    { id: 'green', name: 'Green', color: '#106b52' },
                ]
            }
        }
    },
    'ultimate-guard': {
        name: 'Ultimate Guard',
        models: {
            katana: {
                name: 'Katana',
                defaultId: 'black',
                sleeves: [
                    { id: 'black', name: 'Black', color: '#1d1f1e' },
                    { id: 'autumn-moon', name: 'Autumn Moon', color: '#b8a9a2' },
                    { id: 'white', name: 'White', color: '#e6e6e9' },
                    { id: 'yellow', name: 'Yellow', color: '#e5a522' },
                    { id: 'orange', name: 'Orange', color: '#cc4b20' },
                    { id: 'red', name: 'Red', color: '#b6201c' },
                    { id: 'rising-sun', name: 'Rising Sun', color: '#cf232d' },
                    { id: 'radiant-plum', name: 'Radiant Plum', color: '#65223c' },
                    { id: 'iris-bloom', name: 'Iris Bloom', color: '#54365c' },
                    { id: 'summer-cloud', name: 'Summer Cloud', color: '#af8fd5' },
                    { id: 'blue', name: 'Blue', color: '#282f6b' },
                    { id: 'obsidian-shard', name: 'Obsidian Shard', color: '#2e323c' },
                    { id: 'blue-bird', name: 'Blue Bird', color: '#114c93' },
                    { id: 'mountain-haze', name: 'Mountain Haze', color: '#2e5f77' },
                    { id: 'great-wave', name: 'Great Wave', color: '#11808f' },
                    { id: 'turquoise', name: 'Turquoise', color: '#64c7c1' },
                    { id: 'green', name: 'Green', color: '#13673d' },
                    { id: 'jade-garden', name: 'Jade Garden', color: '#1d8f4e' },
                ]
            }
        }
    }
};
