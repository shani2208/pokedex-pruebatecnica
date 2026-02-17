// Servicio para la PokeAPI
const pokemonService = {
    baseURL: 'https://pokeapi.co/api/v2',
    
    // obtener lista paginada
    async getPokemonList(limit = 20, offset = 0) {
        try {
            const response = await axios.get(`${this.baseURL}/pokemon`, {
                params: { limit, offset }
            });
            
            const pokemonDetails = await Promise.all(
                response.data.results.map(pokemon => 
                    this.getPokemonByName(pokemon.name)
                )
            );
            
            return {
                pokemon: pokemonDetails,
                count: response.data.count,
                next: response.data.next,
                previous: response.data.previous
            };
        } catch (error) {
            console.error('Error:', error);
            throw error;
        }
    },
    
    // buscar pokemon por nombre o id
    async getPokemonByName(nameOrId) {
        try {
            const response = await axios.get(
                `${this.baseURL}/pokemon/${nameOrId.toString().toLowerCase()}`
            );
            
            return this.formatPokemonData(response.data);
        } catch (error) {
            if (error.response && error.response.status === 404) {
                throw new Error('Pokémon no encontrado');
            }
            console.error('Error:', error);
            throw error;
        }
    },
    
    // pokemon que tienen efecto holografico
    legendaryPokemon: [
        'articuno', 'zapdos', 'moltres', 'mewtwo', 'mew',
        'raikou', 'entei', 'suicune', 'lugia', 'ho-oh',
        'regirock', 'regice', 'registeel', 'latias', 'latios',
        'kyogre', 'groudon', 'rayquaza', 'jirachi', 'deoxys',
        'uxie', 'mesprit', 'azelf', 'dialga', 'palkia',
        'heatran', 'regigigas', 'giratina', 'cresselia', 'darkrai',
        'arceus', 'victini', 'cobalion', 'terrakion', 'virizion',
        'tornadus', 'thundurus', 'reshiram', 'zekrom', 'landorus',
        'kyurem', 'keldeo', 'meloetta', 'genesect', 'xerneas',
        'yveltal', 'zygarde', 'diancie', 'hoopa', 'volcanion',
        'charizard', 'pikachu', 'eevee', 'dragonite', 'tyranitar',
        'metagross', 'garchomp', 'lucario', 'zoroark', 'greninja'
    ],
    
    isLegendaryOrSpecial(name) {
        return this.legendaryPokemon.includes(name.toLowerCase());
    },
    
    formatPokemonData(data) {
        return {
            id: data.id,
            name: data.name,
            displayName: data.name.charAt(0).toUpperCase() + data.name.slice(1),
            image: data.sprites.other['official-artwork'].front_default || 
                   data.sprites.front_default,
            types: data.types.map(type => ({
                name: type.type.name,
                displayName: type.type.name.charAt(0).toUpperCase() + 
                           type.type.name.slice(1)
            })),
            height: data.height / 10, // en metros
            weight: data.weight / 10, // en kg
            isLegendary: this.isLegendaryOrSpecial(data.name),
            stats: data.stats.map(stat => ({
                name: stat.stat.name,
                value: stat.base_stat
            }))
        };
    }
};
