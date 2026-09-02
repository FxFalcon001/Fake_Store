# Wireframes / Bocetos

Bocetos de baja fidelidad realizados antes de la implementación.

## Escritorio (≥1024px)

```text
+--------------------------------------------------------------------------+
| [VS] VOLTAGE_STORE            (•) API ONLINE     [ CART 03 | $357.95 ]   |
+--------------------------------------------------------------------------+
| +------------------------------------------+   +----------------------+  |
| | CONTROL                      40 RECORDS  |   | CART // 03  PERSIST. |  |
| | [ / buscar nombre o descripción........ ]|   +----------------------+  |
| | [ CATEGORY v ]        [ SORT v ]         |   | [im] Producto  x1  X |  |
| +------------------------------------------+   | [im] Producto  x2  X |  |
|                                                 | [im] Producto  x1  X |  |
| +----------+  +----------+  +----------+       +----------------------+  |
| |  imagen  |  |  imagen  |  |  imagen  |       | SUBTOTAL     $357.95 |  |
| | cat  SKU |  | cat  SKU |  | cat  SKU |       | SHIPPING       $0.00 |  |
| | Título   |  | Título   |  | Título   |       | TOTAL        $357.95 |  |
| | desc...  |  | desc...  |  | desc...  |       | [ VACIAR CARRITO   ] |  |
| | $99  +ADD|  | $99  +ADD|  | $99  +ADD|       +----------------------+  |
| +----------+  +----------+  +----------+          (columna sticky)       |
|            SHOWING 06 / 40                                               |
+--------------------------------------------------------------------------+
```

## Tablet (640–1023px)

```text
+------------------------------------------+
| [VS] VOLTAGE_STORE        [CART 03 $357] |
+------------------------------------------+
| CONTROL: [ buscar.... ]                  |
| [ CATEGORY v ]      [ SORT v ]           |
+------------------------------------------+
| +--------------+   +--------------+      |
| |   producto   |   |   producto   |      |
| +--------------+   +--------------+      |
| +--------------+   +--------------+      |
| |   producto   |   |   producto   |      |
| +--------------+   +--------------+      |
+------------------------------------------+
| CART // 03  (panel completo apilado)     |
+------------------------------------------+
```

## Móvil (<640px)

```text
+----------------------------+
| VS  VOLTAGE  [CART 03 $57] |
+----------------------------+
| [ / buscar................]|
| [CATEGORY v] [SORT v]      |
+----------------------------+
| +------------------------+ |
| |        imagen          | |
| | cat              SKU   | |
| | Título del producto    | |
| | descripción corta      | |
| | $99.00          + ADD  | |
| +------------------------+ |
| +------------------------+ |
| |        producto        | |
| +------------------------+ |
+----------------------------+
| CART 03 ITEMS  TOTAL $57 ▲ |  <- barra fija inferior
+----------------------------+
```

## Estados contemplados

- **Cargando**: 6 tarjetas esqueleto con animación de pulso.
- **Error de API**: bloque ámbar con el mensaje de error y el indicador `API OFFLINE`.
- **Sin resultados**: mensaje `SIN RESULTADOS` bajo el panel de control.
- **Carrito vacío**: mensaje `CARRITO VACÍO` y botón de vaciar deshabilitado.
