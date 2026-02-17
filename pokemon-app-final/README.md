# PokéDex - Prueba Técnica Front End

Aplicación web interactiva que consume la **PokeAPI** para mostrar información detallada de Pokémon.

## * Características

### Funcionalidades Implementadas
- - Consumo de la PokeAPI para obtener datos de Pokémon
- - Lista paginada de Pokémon (20 por página)
- - Búsqueda de Pokémon individual por nombre o ID
- - Visualización de información completa:
  - Nombre
  - Imagen oficial
  - Tipos con colores distintivos
  - Altura (en metros)
  - Peso (en kilogramos)
  - ID del Pokémon

### Manejo de Estados
- - **Loading**: Spinner animado con Pokébola mientras carga
- - **Error**: Mensaje amigable con opción de reintentar
- - **Vacío**: Mensaje cuando no hay resultados
- - **Navegación**: Paginación funcional con controles de anterior/siguiente

## * Tecnologías Utilizadas

- **Vue.js 3** con Composition API
- **Axios** para peticiones HTTP
- **Vanilla CSS** con variables CSS y diseño responsive
- **PokeAPI** como fuente de datos

## * Estructura del Proyecto

```
pokemon-app/
├── index.html              # Archivo HTML principal
├── app.js                  # Aplicación Vue con componentes inline
├── styles.css              # Estilos globales con animaciones
└── services/
    └── pokemonService.js   # Servicio para consumir API
```

## * Cómo Ejecutar

### Opción 1: Abrir directamente en el navegador
1. Descargar todos los archivos manteniendo la estructura de carpetas
2. Abrir el archivo `index.html` en un navegador web moderno

### Opción 2: Usar un servidor local
```bash
# Si tienes Python instalado
python -m http.server 8000

# Si tienes Node.js instalado
npx serve

# Si tienes PHP instalado
php -S localhost:8000
```

Luego abrir en el navegador: `http://localhost:8000`

## * Características Técnicas

### Separación de Responsabilidades
- **Servicios**: Lógica de API aislada en `pokemonService.js`
- **Componentes**: Componentes reutilizables y con responsabilidad única
- **Reactividad**: Uso de `ref`, `computed` y `onMounted` de Vue 3

### Buenas Prácticas Implementadas
- Código comentado y documentado
- Manejo apropiado de errores con try-catch
- Estados reactivos para UI/UX fluida
- Componentes desacoplados y reutilizables
- Formateo de datos para facilitar su uso
- Diseño responsive para móviles y tablets

## * Diseño

- Interfaz limpia y moderna
- Paleta de colores inspirada en Pokémon
- Colores distintos para cada tipo de Pokémon
- Animaciones suaves y transiciones
- Diseño responsive para todos los dispositivos

## * Funcionalidades Detalladas

### Búsqueda
- Buscar por nombre exacto (ej: "pikachu")
- Buscar por ID (ej: "25")
- No sensible a mayúsculas/minúsculas
- Validación de entrada
- Manejo de Pokémon no encontrados

### Paginación
- 20 Pokémon por página
- Navegación entre páginas
- Indicador de página actual
- Botones deshabilitados cuando no hay más páginas
- Scroll automático al cambiar de página

### Tarjetas de Pokémon
- Imagen oficial de alta calidad
- ID con formato (#001, #025, etc.)
- Nombre capitalizado
- Badges de tipo con colores oficiales
- Información de altura y peso formateada
- Efecto hover con animación
- Fallback si la imagen no carga

## * Notas de Desarrollo

### Decisiones de Diseño
- Uso de Vue 3 CDN para simplicidad (sin build process)
- Composition API para mejor organización del código
- Axios para mejor manejo de peticiones HTTP
- CSS puro para tener control total del diseño

### Mejoras Futuras Potenciales
- Filtrado por tipo de Pokémon
- Ordenamiento por diferentes criterios
- Guardar favoritos en localStorage
- Modo oscuro
- Gráficas de estadísticas
- Comparación entre Pokémon
- PWA (Progressive Web App)

## * Solución de Problemas

**Si las imágenes no cargan:**
- Verificar conexión a internet
- La API puede tener rate limiting

**Si la búsqueda no funciona:**
- Verificar que el nombre esté bien escrito
- Probar con minúsculas
- Verificar la consola del navegador para errores

## 📄 Licencia

Este proyecto fue desarrollado como prueba técnica y es de uso educativo.

---

**Desarrollado para la prueba técnica de Front End Developer**
