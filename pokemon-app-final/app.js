/**
 * Aplicación Principal - PokéDex
 * Usa Vue 3 con componentes inline para compatibilidad con CDN
 */
const { createApp } = Vue;

createApp({
    data() {
        return {
            // Estados reactivos
            pokemonList: [],
            currentPokemon: null,
            selectedPokemon: null, // Para el modal
            isLoading: false,
            error: null,
            currentPage: 1,
            totalCount: 0,
            hasNext: false,
            hasPrevious: false,
            viewMode: 'list', // 'list' o 'single'
            searchQuery: '',
            isFocused: false,
            
            // Constantes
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
        /**
         * Carga la lista de Pokémon con paginación
         */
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
        
        /**
         * Busca un Pokémon específico por nombre o ID
         */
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
        
        /**
         * Maneja el cambio de página
         */
        handlePageChange(page) {
            this.loadPokemonList(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        
        /**
         * Vuelve a la lista principal
         */
        backToList() {
            this.searchQuery = '';
            this.loadPokemonList(this.currentPage);
        },
        
        /**
         * Intenta recargar los datos
         */
        retry() {
            if (this.viewMode === 'list') {
                this.loadPokemonList(this.currentPage);
            } else {
                this.error = null;
            }
        },
        
        /**
         * Limpia la búsqueda
         */
        clearSearch() {
            this.searchQuery = '';
        },
        
        /**
         * Calcula el color dominante basado en el primer tipo
         */
        getPrimaryTypeColor(pokemon) {
            return pokemon.types[0]?.name || 'normal';
        },
        
        /**
         * Abre el modal con los detalles del Pokémon
         */
        openPokemonModal(pokemon) {
            this.selectedPokemon = pokemon;
            document.body.style.overflow = 'hidden';
        },
        
        /**
         * Cierra el modal
         */
        closePokemonModal() {
            this.selectedPokemon = null;
            document.body.style.overflow = '';
        }
    },
    
    mounted() {
        // Cargar lista inicial al montar el componente
        this.loadPokemonList(1);
    },
    
    template: `
        <div class="app">
            <header class="header">
                <h1 class="header__title">
                    <span class="header__pokeball">⚪</span>
                    PokéDex
                </h1>
                <p class="header__subtitle">Colecciona y explora cartas Pokémon</p>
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
                                @focus="isFocused = true"
                                @blur="isFocused = false"
                            />
                            <button 
                                v-if="searchQuery"
                                type="button"
                                @click="clearSearch"
                                class="search-clear"
                            >
                                ✕
                            </button>
                        </div>
                        <button type="submit" class="search-button">
                            <span class="search-button__text">Buscar</span>
                            <span class="search-button__icon">→</span>
                        </button>
                    </form>
                    <div class="search-hint" v-if="!searchQuery">
                        <span>💡 Haz clic en cualquier carta para ver más detalles</span>
                    </div>
                </div>
                
                <!-- Botón para volver a la lista -->
                <div v-if="viewMode === 'single' && !error" class="back-button-container">
                    <button @click="backToList" class="back-button">
                        ← Volver a la lista
                    </button>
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
                    <button @click="retry" class="error-button">
                        Intentar de nuevo
                    </button>
                </div>
                
                <!-- Estado vacío -->
                <div v-else-if="isEmpty" class="empty-state">
                    <p class="empty-state__message">
                        No se encontraron Pokémon
                    </p>
                </div>
                
                <!-- Vista de Pokémon individual -->
                <div v-else-if="viewMode === 'single' && currentPokemon" class="single-view">
                    <div class="pokemon-card" @click="openPokemonModal(currentPokemon)">
                        <div class="pokemon-card__holographic"></div>
                        <div class="pokemon-card__shine"></div>
                        
                        <div class="pokemon-card__header">
                            <h2 class="pokemon-card__name">{{ currentPokemon.displayName }}</h2>
                            <span class="pokemon-card__number">#{{ String(currentPokemon.id).padStart(3, '0') }}</span>
                        </div>
                        
                        <div class="pokemon-card__image-container">
                            <div class="pokemon-card__image-bg" :class="'pokemon-card__image-bg--' + getPrimaryTypeColor(currentPokemon)"></div>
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
                                :class="['pokemon-type', 'pokemon-type--' + type.name]"
                            >
                                {{ type.displayName }}
                            </span>
                        </div>
                        
                        <div class="pokemon-card__stats-compact">
                            <div class="stat-compact">
                                <span class="stat-compact__label">Altura</span>
                                <span class="stat-compact__value">{{ currentPokemon.height }}m</span>
                            </div>
                            <div class="stat-compact">
                                <span class="stat-compact__label">Peso</span>
                                <span class="stat-compact__value">{{ currentPokemon.weight }}kg</span>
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
                            :style="{ animationDelay: (index * 0.03) + 's' }"
                            @click="openPokemonModal(pokemon)"
                        >
                            <div class="pokemon-card__holographic"></div>
                            <div class="pokemon-card__shine"></div>
                            
                            <div class="pokemon-card__header">
                                <h2 class="pokemon-card__name">{{ pokemon.displayName }}</h2>
                                <span class="pokemon-card__number">#{{ String(pokemon.id).padStart(3, '0') }}</span>
                            </div>
                            
                            <div class="pokemon-card__image-container">
                                <div class="pokemon-card__image-bg" :class="'pokemon-card__image-bg--' + getPrimaryTypeColor(pokemon)"></div>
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
                                    :class="['pokemon-type', 'pokemon-type--' + type.name]"
                                >
                                    {{ type.displayName }}
                                </span>
                            </div>
                            
                            <div class="pokemon-card__stats-compact">
                                <div class="stat-compact">
                                    <span class="stat-compact__label">Altura</span>
                                    <span class="stat-compact__value">{{ pokemon.height }}m</span>
                                </div>
                                <div class="stat-compact">
                                    <span class="stat-compact__label">Peso</span>
                                    <span class="stat-compact__value">{{ pokemon.weight }}kg</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Paginación -->
                    <div class="pagination">
                        <button 
                            @click="handlePageChange(currentPage - 1)"
                            :disabled="!hasPrevious"
                            class="pagination__button"
                        >
                            ← Anterior
                        </button>
                        
                        <span class="pagination__info">
                            Página {{ currentPage }} de {{ totalPages }}
                        </span>
                        
                        <button 
                            @click="handlePageChange(currentPage + 1)"
                            :disabled="!hasNext"
                            class="pagination__button"
                        >
                            Siguiente →
                        </button>
                    </div>
                </div>
            </main>
            
            <!-- Modal de Pokémon Expandido -->
            <div v-if="selectedPokemon" class="modal-overlay" @click="closePokemonModal">
                <div class="modal-card" @click.stop :class="'modal-card--' + getPrimaryTypeColor(selectedPokemon)">
                    <button class="modal-close" @click="closePokemonModal">✕</button>
                    
                    <div class="modal-card__content">
                        <div class="modal-card__header">
                            <h2 class="modal-card__name">{{ selectedPokemon.displayName }}</h2>
                            <span class="modal-card__number">#{{ String(selectedPokemon.id).padStart(3, '0') }}</span>
                        </div>
                        
                        <div class="modal-card__image-wrapper">
                            <div class="modal-card__image-glow" :class="'glow--' + getPrimaryTypeColor(selectedPokemon)"></div>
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
                                :class="['pokemon-type-large', 'pokemon-type--' + type.name]"
                            >
                                {{ type.displayName }}
                            </span>
                        </div>
                        
                        <div class="modal-card__stats">
                            <div class="stat-item">
                                <div class="stat-item__icon">📏</div>
                                <div class="stat-item__info">
                                    <span class="stat-item__label">Altura</span>
                                    <span class="stat-item__value">{{ selectedPokemon.height }} metros</span>
                                </div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-item__icon">⚖️</div>
                                <div class="stat-item__info">
                                    <span class="stat-item__label">Peso</span>
                                    <span class="stat-item__value">{{ selectedPokemon.weight }} kg</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <footer class="footer">
                <p>Datos obtenidos de <a href="https://pokeapi.co/" target="_blank">PokéAPI</a></p>
            </footer>
        </div>
    `
}).mount('#app');
