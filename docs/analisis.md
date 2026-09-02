# Análisis de diseño y experiencia de usuario

## 1. Decisiones de interfaz

La aplicación adopta una metáfora de **"terminal de comercio"**: una consola oscura en la que el catálogo
es un conjunto de registros y el carrito es un instrumento de medición siempre visible.

- **Paleta oscura de alto contraste** (`ink #0a0f14`, `panel #111922`, `edge #243039`) con dos acentos:
  turquesa (`signal #2dd4bf`) para acciones y estado positivo, y ámbar (`amber #fbbf24`) para el carrito
  y estados de advertencia. Texto principal en gris muy claro sobre fondos oscuros: contraste superior a 7:1.
- **Tipografía**: Space Grotesk para títulos y nombres de producto (legible y con carácter técnico) y
  JetBrains Mono para precios, etiquetas y metadatos. Los precios se muestran con cifras tabulares para
  facilitar la comparación visual entre tarjetas.
- **Jerarquía**: cabecera fija con estado de la API y resumen del carrito → panel de control (búsqueda,
  categoría, orden) → grid de productos → panel de carrito.
- **Accesibilidad**: `label` asociado a cada control, `aria-label` en botones de icono, área táctil mínima
  de 40px, foco visible mediante el borde turquesa.

## 2. Diseño responsivo

| Breakpoint | Grid de productos | Carrito |
|---|---|---|
| Móvil (<640px) | 1 columna | Panel al final + barra fija inferior con total |
| Tablet (≥640px) | 2 columnas | Panel bajo el catálogo |
| Escritorio (≥1024px) | 3 columnas | Columna lateral fija (`sticky`) de 340px |

El carrito nunca queda oculto: en escritorio es una barra lateral pegajosa; en móvil hay una barra inferior
persistente con el número de artículos y el total.

## 3. Estructura de datos

### Producto (tal como llega de la API)

```js
{ id, title, price, description, category, image, rating: { rate, count } }
```

### Carrito

El carrito es un **objeto indexado por `id` de producto** (no un array):

```js
const cart = {
  7: { id: 7, title: "...", price: 695, image: "...", category: "jewelery", qty: 2 }
}
```

Motivos:

- Acceso, actualización y borrado en O(1) sin recorrer un array (`cart[id]`, `delete cart[id]`).
- Evita duplicados por construcción: agregar un producto ya presente solo incrementa `qty`.
- Se serializa directamente con `JSON.stringify` para `localStorage` bajo la clave `voltage_store_cart`.
- Solo se guarda un *snapshot* mínimo de cada producto (id, título, precio, imagen, categoría, cantidad),
  de modo que el carrito se puede volver a renderizar aunque la API no responda.

Los totales son funciones derivadas del objeto (`cartCount`, `cartTotal`), nunca datos duplicados que
puedan quedar desincronizados.

### Flujo de datos

```
fetch(API) ─> products[] ─> buscar ─> filtrar ─> ordenar ─> render del grid
                                  cart{} <─> localStorage <─> render del panel
```

## 4. Justificación de filtros y ordenamientos

- **Búsqueda por texto (evento `input`)**: filtra por título *y* descripción, porque en la FakeStore API el
  título suele ser genérico y el detalle relevante (material, capacidad) vive en la descripción. Responde en
  cada pulsación para dar retroalimentación inmediata.
- **Filtro por categoría (evento `change`)**: la API expone 4 categorías; un `select` es más económico en
  espacio que 4 pestañas y funciona igual en móvil. Las opciones se generan dinámicamente desde los datos,
  así que la UI no se rompe si la API cambia.
- **Ordenamientos**:
  - *Recomendado* (por valoración) como orden por defecto: sin criterio explícito del usuario, mostrar primero
    lo mejor valorado reduce la carga de decisión.
  - *Precio ascendente/descendente*: es el criterio de compra más frecuente (presupuesto y gama alta).
  - *Nombre A→Z / Z→A*: útil para reencontrar un producto ya conocido.
- Los tres controles son **componibles**: se aplican en cadena (buscar → filtrar → ordenar) y el contador
  `SHOWING n / total` explica siempre por qué se ven menos productos, evitando la sensación de error.

## 5. Carrito desplegable y checkout

- El carrito pasó de barra lateral fija a **botón con ícono en la cabecera (esquina superior derecha)**: libera ancho
  para el catálogo, es un patrón reconocible en e-commerce y funciona igual en móvil y escritorio.
- El panel se abre **solo por clic** como *drawer* lateral con overlay; cerrable con ✕, clic fuera o `Esc` (accesible por teclado,
  `role="dialog"` y `aria-modal`).
- La **simulación de compra está en inglés** (checkout, envío, pago de prueba, resumen y confirmación) para reflejar el
  estándar de la mayoría de pasarelas; el catálogo mantiene su interfaz en español.
- El pedido valida campos obligatorios, formato de correo y longitud de tarjeta antes de confirmar; al confirmar se genera
  un número de pedido y se vacía el carrito (también en `localStorage`).
