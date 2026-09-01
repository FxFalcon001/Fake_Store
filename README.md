# Voltage Store — Catálogo interactivo con carrito persistente

Aplicación web en **HTML + CSS + JavaScript puro** que consume la API pública
[FakeStore API](https://fakestoreapi.com/products), renderiza los productos dinámicamente en el DOM
y permite comprar mediante un carrito con persistencia en `localStorage`.

## Funcionalidades

- **Consumo de API** con `fetch()` y `async/await`, con manejo de errores (`try/catch`) y estado de carga (skeletons).
- **DOM dinámico**: las tarjetas se crean con `createElement()` y se vuelven a renderizar al buscar, filtrar u ordenar.
- **Carrito**: agregar, aumentar, disminuir, eliminar y vaciar; cálculo de subtotal, total y número de artículos.
- **Persistencia**: el carrito se guarda en `localStorage` (clave `voltage_store_cart`) y se restaura al recargar.
- **Eventos**: `click` (agregar/quitar), `change` (categoría y orden), `input` (búsqueda por nombre o descripción).
- **Responsivo**: 1 / 2 / 3 columnas; carrito lateral fijo en escritorio y barra inferior fija en móvil.

## Estructura

```
tienda-voltage/
├── index.html        # estructura y marcado semántico
├── styles.css        # design tokens, layout responsivo y componentes
├── app.js            # estado, API, carrito, filtros, render y eventos
└── docs/
    ├── analisis.md   # decisiones de diseño, estructura de datos y justificación de filtros
    └── wireframes.md # bocetos de escritorio, tablet y móvil
```

## Cómo ejecutar

Opción 1 — abrir `index.html` directamente en el navegador.

Opción 2 (recomendada, servidor local):

```bash
cd tienda-voltage
python3 -m http.server 5173
# abrir http://localhost:5173
```

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| _(añadir `docs/captura-escritorio.png`)_ | _(añadir `docs/captura-movil.png`)_ |

## Documentación de diseño

- [Análisis de diseño y UX](docs/analisis.md)
- [Wireframes](docs/wireframes.md)

## Carrito y compra (novedades)

- El carrito vive en un **botón con ícono en la esquina superior derecha** con la insignia de cantidad y el total.
- El panel del carrito **solo se abre al hacer clic** en ese botón (drawer lateral con fondo oscurecido; se cierra con la ✕, el fondo o la tecla `Esc`).
- Desde el carrito, **PROCEED TO CHECKOUT** abre una **simulación de compra en inglés**: datos de envío, pago de prueba, resumen del pedido, validación de campos y pantalla *Order confirmed* con número de pedido. Al confirmar, el carrito se vacía también en `localStorage`.
