## Qué es y qué se busca

La aplicación se llama **OrchestrIA** (lo eligió el dueño: «orchestra» en inglés con IA al final). La carpeta y el repositorio (`em3ge/gestor-ia`, privado) llevan un nombre neutro. Es un gestor de IAs gratuitas: elige sola la más capaz para cada consulta, contrasta varias con un juez, reparte listas de encargos, busca en Internet, lee adjuntos y genera archivos que se pueden encadenar a otra consulta. Mientras trabaja enseña a qué IAs consulta.

El dueño la quiere gratis para él, pública, y que cada persona tenga su propio cupo diario: por eso cada uno pone sus claves, que se quedan en su navegador.

## Normas del proyecto

- **Sin servidor propio y sin dependencias.** Lo que hay en `web/` es lo que se publica; no hay paso de construcción.
- **Ningún texto de fuera ejecuta nada**: lo de una IA, de Internet o de un archivo se pinta sin `innerHTML`.
- **Un fallo nunca se calla**: si una IA no contesta, no se pudo buscar o no se pudo guardar, se dice en pantalla.
- **Todo texto nuevo, en los cinco idiomas** (`tr()` y `textos.js`); la prueba falla si falta alguno.
- **Las pruebas con IAs reales gastan el cupo del dueño**: una vez, no en bucle.

## Cómo ponerlo en marcha

1. `npm run servir` y abrir `http://localhost:8123` (con `#demo` al final, IAs de mentira).
2. Pruebas: `npm test` (motor) y `npm run navegador` (pantalla en Chrome sin ventana).
3. Publicar: `.\publicar.ps1` copia `web/` a la carpeta `orchestria` de esta web y la sube.

## Estado al acabar el 29 de noviembre de 2026

Publicada en `https://em3ge.github.io/orchestria/`. Probado en el ordenador: 26 pruebas del motor, 31 comprobaciones de la pantalla y, con IAs reales, una consulta sencilla, un contraste con relevos y un reparto de dos encargos. **No se ha abierto en ningún móvil**, no se ha adjuntado una foto ni un PDF de verdad y no se han abierto en Word y Excel los archivos generados.

## Lo siguiente

1. Que el dueño la pruebe en su móvil con sus claves.
2. Dirección propia. Ahora comparte sitio con las demás páginas de esta web, y eso es un riesgo para las claves guardadas si alguna de ellas tuviera un fallo. La salida gratuita es una organización de GitHub, que tiene que crear el dueño desde la web de GitHub.
3. Google Play, cuando la dirección sea definitiva: el paquete queda atado a ella.
