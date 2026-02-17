/**
 * App Principal - PokéDex
 */
const { createApp } = Vue;

createApp({
    data() {
        return {
            pokemonList: [],
            currentPokemon: null,
            selectedPokemon: null,
            isLoading: false,
            error: null,
            currentPage: 1,
            totalCount: 0,
            hasNext: false,
            hasPrevious: false,
            viewMode: 'list',
            searchQuery: '',
            isFocused: false,
            
            // para autocompletado
            allPokemonNames: [],
            suggestions: [],
            showSuggestions: false,
            loadingNames: true,
            
            ITEMS_PER_PAGE: 20
        };
    },
    
    computed: {
        totalPages() {
            return Math.ceil(this.totalCount / this.ITEMS_PER_PAGE);
        },
        
        isEmpty() {
            return !this.isLoading && !this.error && 
                   this.pokemonList.length === 0 && 
                   !this.currentPokemon;
        }
    },
    
    methods: {
        // cargar todos los nombres para el buscador
        async loadAllPokemonNames() {
            try {
                const response = await axios.get('https://pokeapi.co/api/v2/pokemon?limit=10000');
                this.allPokemonNames = response.data.results.map(p => ({
                    name: p.name,
                    displayName: p.name.charAt(0).toUpperCase() + p.name.slice(1)
                }));
                this.loadingNames = false;
            } catch (error) {
                console.error('Error cargando nombres:', error);
                this.loadingNames = false;
            }
        },
        
        // filtrar pokemon mientras escribes
        filterSuggestions() {
            const query = this.searchQuery.toLowerCase().trim();
            
            if (query.length === 0) {
                this.suggestions = [];
                this.showSuggestions = false;
                return;
            }
            
            // primero los que empiezan con la búsqueda
            const startsWith = this.allPokemonNames.filter(p => 
                p.name.startsWith(query)
            ).slice(0, 8);
            
            // luego los que contienen el texto
            if (startsWith.length < 8) {
                const contains = this.allPokemonNames.filter(p => 
                    p.name.includes(query) && !p.name.startsWith(query)
                ).slice(0, 8 - startsWith.length);
                
                this.suggestions = [...startsWith, ...contains];
            } else {
                this.suggestions = startsWith;
            }
            
            this.showSuggestions = this.suggestions.length > 0;
        },
        
        selectSuggestion(pokemonName) {
            this.searchQuery = pokemonName;
            this.showSuggestions = false;
            this.searchPokemon();
        },
        
        handleClickOutside() {
            setTimeout(() => {
                this.showSuggestions = false;
            }, 200);
        },
        
        async loadPokemonList(page = 1) {
            this.isLoading = true;
            this.error = null;
            this.viewMode = 'list';
            this.currentPokemon = null;
            
            try {
                const offset = (page - 1) * this.ITEMS_PER_PAGE;
                const data = await pokemonService.getPokemonList(
                    this.ITEMS_PER_PAGE, 
                    offset
                );
                
                console.log('Pokemon cargados:', data.pokemon.length); // debug
                
                this.pokemonList = data.pokemon;
                this.totalCount = data.count;
                this.hasNext = !!data.next;
                this.hasPrevious = !!data.previous;
                this.currentPage = page;
            } catch (err) {
                this.error = err.message || 'Error al cargar la lista de Pokémon';
                this.pokemonList = [];
            } finally {
                this.isLoading = false;
            }
        },
        
        // buscar pokemon especifico
        async searchPokemon() {
            if (!this.searchQuery.trim()) return;
            
            this.isLoading = true;
            this.error = null;
            this.viewMode = 'single';
            this.pokemonList = [];
            
            try {
                const pokemon = await pokemonService.getPokemonByName(this.searchQuery.trim());
                this.currentPokemon = pokemon;
            } catch (err) {
                this.error = err.message || 'No se pudo encontrar el Pokémon';
                this.currentPokemon = null;
            } finally {
                this.isLoading = false;
            }
        },
        
        handlePageChange(page) {
            this.loadPokemonList(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        
        backToList() {
            this.searchQuery = '';
            this.loadPokemonList(this.currentPage);
        },
        
        retry() {
            if (this.viewMode === 'list') {
                this.loadPokemonList(this.currentPage);
            } else {
                this.error = null;
            }
        },
        
        clearSearch() {
            this.searchQuery = '';
            this.suggestions = [];
            this.showSuggestions = false;
            if (this.viewMode === 'single' || this.error) {
                this.backToList();
            }
        },
        
        getPrimaryType(pokemon) {
            return pokemon.types[0]?.name || 'normal';
        },
        
        openPokemonModal(pokemon) {
            this.selectedPokemon = pokemon;
            document.body.style.overflow = 'hidden';
        },
        
        closePokemonModal() {
            this.selectedPokemon = null;
            document.body.style.overflow = '';
        },
        
        // calcular HP basado en stats
        calculateHP(pokemon) {
            if (pokemon.stats && pokemon.stats.length > 0) {
                const hpStat = pokemon.stats.find(s => s.name === 'hp');
                return hpStat ? hpStat.value : 100;
            }
            // fallback
            return 100 + (pokemon.id * 2);
        }
    },
    
    mounted() {
        this.loadPokemonList(1);
        this.loadAllPokemonNames(); // cargar nombres para busqueda
    },
    
    template: `
        <div class="app">
            <header class="header">
                <div class="header__title-container">
                    <div class="header__pokeball-logo">
                        <div class="pokeball">
                            <div class="pokeball-top"></div>
                            <div class="pokeball-bottom"></div>
                            <div class="pokeball-middle"></div>
                            <div class="pokeball-button"></div>
                        </div>
                    </div>
                    <h1 class="header__title">PokéDex Collector</h1>
                </div>
                <p class="header__subtitle">Descubre y colecciona cartas Pokémon legendarias</p>
            </header>
            
            <main class="main">
                <!-- Búsqueda -->
                <div class="search-container">
                    <form @submit.prevent="searchPokemon" class="search-form">
                        <div class="search-wrapper" :class="{ 'search-wrapper--focused': isFocused }">
                            <div class="search-icon">🔍</div>
                            <input 
                                v-model="searchQuery"
                                type="text"
                                placeholder="Buscar Pokémon por nombre o número..."
                                class="search-input"
                                @focus="isFocused = true; filterSuggestions()"
                                @blur="isFocused = false; handleClickOutside()"
                                @input="filterSuggestions"
                                autocomplete="off"
                            />
                            <button 
                                v-if="searchQuery"
                                type="button"
                                @click="clearSearch"
                                class="search-clear"
                            >
                                ✕
                            </button>
                            
                            <!-- Sugerencias de búsqueda -->
                            <div v-if="showSuggestions && suggestions.length > 0" class="search-suggestions">
                                <div 
                                    v-for="suggestion in suggestions" 
                                    :key="suggestion.name"
                                    class="search-suggestion-item"
                                    @mousedown="selectSuggestion(suggestion.name)"
                                >
                                    <span class="suggestion-icon">⚡</span>
                                    <span class="suggestion-name">{{ suggestion.displayName }}</span>
                                </div>
                            </div>
                        </div>
                        <button type="submit" class="search-button">
                            Buscar
                        </button>
                    </form>
                </div>
                
                <!-- Estado de carga -->
                <div v-if="isLoading" class="loading-container">
                    <div class="loading-spinner">
                        <div class="pokeball-loader">
                            <div class="pokeball-loader__top"></div>
                            <div class="pokeball-loader__bottom"></div>
                            <div class="pokeball-loader__button">
                                <div class="pokeball-loader__button-inner"></div>
                            </div>
                        </div>
                    </div>
                    <div class="loading-text">
                        <span class="loading-text__main">Buscando Pokémon</span>
                        <span class="loading-dots">
                            <span>.</span><span>.</span><span>.</span>
                        </span>
                    </div>
                </div>
                
                <!-- Estado de error -->
                <div v-else-if="error" class="error-container">
                    <div class="error-icon">⚠️</div>
                    <h3 class="error-title">¡Oops!</h3>
                    <p class="error-message">{{ error }}</p>
                    <div class="error-buttons">
                        <button @click="retry" class="error-button">
                            Intentar de nuevo
                        </button>
                        <button @click="backToList" class="error-button error-button--secondary">
                            ← Volver a la lista
                        </button>
                    </div>
                </div>
                
                <!-- Estado vacío -->
                <div v-else-if="isEmpty" class="empty-state">
                    <p class="empty-state__message">
                        No se encontraron Pokémon
                    </p>
                </div>
                
                <!-- Vista de Pokémon individual -->
                <div v-else-if="viewMode === 'single' && currentPokemon" class="single-view">
                    <button @click="backToList" class="search-button" style="margin-bottom: 24px;">
                        ← Volver a la lista
                    </button>
                    <div class="pokemon-grid" style="grid-template-columns: 1fr; max-width: 400px; margin: 0 auto;">
                        <div 
                            class="pokemon-card"
                            :class="{ 'pokemon-card--legendary': currentPokemon.isLegendary }"
                            @click="openPokemonModal(currentPokemon)"
                        >
                            <div class="pokemon-card__container">
                                <div class="pokemon-card__inner">
                                    <div class="pokemon-card__background" :style="{ background: 'var(--type-' + getPrimaryType(currentPokemon) + ')' }"></div>
                                    
                                    <div class="pokemon-card__header">
                                        <div class="pokemon-card__name">{{ currentPokemon.displayName }}</div>
                                        <div class="pokemon-card__hp">
                                            <span class="pokemon-card__hp-icon">❤️</span>
                                            <span>{{ calculateHP(currentPokemon) }}</span>
                                        </div>
                                    </div>
                                    
                                    <div class="pokemon-card__image-container">
                                        <img 
                                            :src="currentPokemon.image" 
                                            :alt="currentPokemon.displayName"
                                            class="pokemon-card__image"
                                        />
                                    </div>
                                    
                                    <div class="pokemon-card__types">
                                        <span 
                                            v-for="type in currentPokemon.types" 
                                            :key="type.name"
                                            :class="['pokemon-type-badge', 'pokemon-type-badge--' + type.name]"
                                        >
                                            {{ type.displayName }}
                                        </span>
                                    </div>
                                    
                                    <div class="pokemon-card__footer">
                                        <div class="pokemon-card__stats">
                                            <div class="pokemon-card__stat">
                                                <span class="pokemon-card__stat-icon">📏</span>
                                                <span class="pokemon-card__stat-label">Altura</span>
                                                <span class="pokemon-card__stat-value">{{ currentPokemon.height }}m</span>
                                            </div>
                                            <div class="pokemon-card__stat">
                                                <span class="pokemon-card__stat-icon">⚖️</span>
                                                <span class="pokemon-card__stat-label">Peso</span>
                                                <span class="pokemon-card__stat-value">{{ currentPokemon.weight }}kg</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="pokemon-card__id">#{{ String(currentPokemon.id).padStart(3, '0') }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Vista de lista de Pokémon -->
                <div v-else-if="viewMode === 'list' && pokemonList.length > 0">
                    <div class="pokemon-grid">
                        <div 
                            v-for="(pokemon, index) in pokemonList" 
                            :key="pokemon.id"
                            class="pokemon-card"
                            :class="{ 'pokemon-card--legendary': pokemon.isLegendary }"
                            :style="{ animationDelay: (index * 0.03) + 's' }"
                            @click="openPokemonModal(pokemon)"
                        >
                            <div class="pokemon-card__container">
                                <div class="pokemon-card__inner">
                                    <div class="pokemon-card__background" :style="{ background: 'var(--type-' + getPrimaryType(pokemon) + ')' }"></div>
                                    
                                    <div class="pokemon-card__header">
                                        <div class="pokemon-card__name">{{ pokemon.displayName }}</div>
                                        <div class="pokemon-card__hp">
                                            <span class="pokemon-card__hp-icon">❤️</span>
                                            <span>{{ calculateHP(pokemon) }}</span>
                                        </div>
                                    </div>
                                    
                                    <div class="pokemon-card__image-container">
                                        <img 
                                            :src="pokemon.image" 
                                            :alt="pokemon.displayName"
                                            class="pokemon-card__image"
                                        />
                                    </div>
                                    
                                    <div class="pokemon-card__types">
                                        <span 
                                            v-for="type in pokemon.types" 
                                            :key="type.name"
                                            :class="['pokemon-type-badge', 'pokemon-type-badge--' + type.name]"
                                        >
                                            {{ type.displayName }}
                                        </span>
                                    </div>
                                    
                                    <div class="pokemon-card__footer">
                                        <div class="pokemon-card__stats">
                                            <div class="pokemon-card__stat">
                                                <span class="pokemon-card__stat-icon">📏</span>
                                                <span class="pokemon-card__stat-label">Altura</span>
                                                <span class="pokemon-card__stat-value">{{ pokemon.height }}m</span>
                                            </div>
                                            <div class="pokemon-card__stat">
                                                <span class="pokemon-card__stat-icon">⚖️</span>
                                                <span class="pokemon-card__stat-label">Peso</span>
                                                <span class="pokemon-card__stat-value">{{ pokemon.weight }}kg</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="pokemon-card__id">#{{ String(pokemon.id).padStart(3, '0') }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Paginación Mejorada -->
                    <div class="pagination">
                        <button 
                            @click="handlePageChange(currentPage - 1)"
                            :disabled="!hasPrevious"
                            class="pagination__button"
                        >
                            <span class="pagination__button-icon">◀</span>
                            <span class="pagination__button-text">Anterior</span>
                        </button>
                        
                        <div class="pagination__info">
                            <div class="pagination__pokeball">
                                <div class="pokeball">
                                    <div class="pokeball-top"></div>
                                    <div class="pokeball-bottom"></div>
                                    <div class="pokeball-middle"></div>
                                    <div class="pokeball-button"></div>
                                </div>
                            </div>
                            <span>Página {{ currentPage }} / {{ totalPages }}</span>
                        </div>
                        
                        <button 
                            @click="handlePageChange(currentPage + 1)"
                            :disabled="!hasNext"
                            class="pagination__button"
                        >
                            <span class="pagination__button-text">Siguiente</span>
                            <span class="pagination__button-icon">▶</span>
                        </button>
                    </div>
                </div>
            </main>
            
            <!-- Modal Mejorado -->
            <div v-if="selectedPokemon" class="modal-overlay" @click="closePokemonModal">
                <div 
                    class="modal-card"
                    :class="{ 'modal-card--legendary': selectedPokemon.isLegendary }"
                    @click.stop
                >
                    <button class="modal-close" @click="closePokemonModal">✕</button>
                    
                    <div class="modal-card__inner">
                        <div class="modal-card__content">
                            <div class="modal-card__header">
                                <h2 class="modal-card__name">{{ selectedPokemon.displayName }}</h2>
                                <span class="modal-card__id">#{{ String(selectedPokemon.id).padStart(3, '0') }}</span>
                            </div>
                            
                            <div class="modal-card__image-container">
                                <img 
                                    :src="selectedPokemon.image" 
                                    :alt="selectedPokemon.displayName"
                                    class="modal-card__image"
                                />
                            </div>
                            
                            <div class="modal-card__types">
                                <span 
                                    v-for="type in selectedPokemon.types" 
                                    :key="type.name"
                                    :class="['pokemon-type-badge', 'pokemon-type-badge--' + type.name]"
                                    style="font-size: 1rem; padding: 8px 20px;"
                                >
                                    {{ type.displayName }}
                                </span>
                            </div>
                            
                            <div class="modal-card__info">
                                <h3 class="modal-card__info-title">Estadísticas</h3>
                                <div class="modal-card__stats-grid">
                                    <div class="modal-stat-item">
                                        <span class="modal-stat-item__label">HP</span>
                                        <span class="modal-stat-item__value">{{ calculateHP(selectedPokemon) }}</span>
                                    </div>
                                    <div class="modal-stat-item">
                                        <span class="modal-stat-item__label">Número</span>
                                        <span class="modal-stat-item__value">#{{ selectedPokemon.id }}</span>
                                    </div>
                                    <div class="modal-stat-item">
                                        <span class="modal-stat-item__label">Altura</span>
                                        <span class="modal-stat-item__value">{{ selectedPokemon.height }}m</span>
                                    </div>
                                    <div class="modal-stat-item">
                                        <span class="modal-stat-item__label">Peso</span>
                                        <span class="modal-stat-item__value">{{ selectedPokemon.weight }}kg</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
}).mount('#app');
