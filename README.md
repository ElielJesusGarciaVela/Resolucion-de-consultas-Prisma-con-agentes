# La actividad se encuentra realizada en el archivo [plantilla-entrega.md](plantilla-entrega.md).


# Prisma Lab · Gestión de empleados

Aplicación Angular en español basada en [Actividad Prisma Gestion Empleados.pdf](Actividad%20Prisma%20Gestion%20Empleados.pdf). Incluye los 57 ejercicios del documento en sus cinco bloques (A–E), el esquema de PostgreSQL, el modelo Prisma y los datos ficticios del anexo.

## Puesta en marcha

Requisitos: Node.js 22.12 o posterior (LTS recomendado), npm y Docker Compose.

```bash
npm ci
cp .env.example .env
npm run setup
npm start
```

Abre **http://localhost:4200**. `setup` levanta PostgreSQL en el puerto `5434`, aplica la migración inicial y carga los datos. Después, `npm start` arranca Angular y la API local en el puerto `3001`. Para detener solamente PostgreSQL sin borrar su volumen, usa `npm run db:down`.

## Código de acceso a las soluciones

El responsable del laboratorio puede configurar `SOLUTIONS_ACCESS_CODE` en `.env` con un código propio de hasta 128 caracteres y reiniciar la aplicación. Si el código queda vacío, las soluciones permanecen desactivadas; los ejercicios, las pistas y la ejecución de consultas siguen disponibles.

Al pulsar **Ver solución**, el navegador pide el código y la API lo comprueba antes de enviar la respuesta. El código solo se recuerda hasta que se recarga la página o se pulsa **Bloquear soluciones**. Si se carga una referencia en el editor, la copia es temporal y no sustituye al borrador guardado. Para que la restricción sea efectiva en clase, da al alumnado acceso a la página web, no a los archivos del servidor ni a `.env`.

## Cómo practicar

1. Elige un ejercicio o recorre la actividad con **Anterior** y **Siguiente**.
2. Completa la asignación TypeScript que aparece en el editor con `prisma.empleado` o `prisma.departamento`. Pulsa **Ejecutar consulta** (o `Ctrl+Enter`).
3. La salida aparece como tabla o JSON. Puedes abrir una pista, consultar el PDF o cargar una solución de referencia en el editor si tienes el código de acceso.

Puedes plegar los paneles de ejercicios y esquema por separado. Cuando ambos están ocultos, el editor y los resultados ocupan todo el ancho disponible. La vista se recuerda en el navegador.

Cada ejercicio indica una variable y el tipo esperado. Por ejemplo:

```typescript
import type { Empleado } from '@prisma/client';

const empleados: Empleado[] = await prisma.empleado.findMany();
return empleados;
```

Para varias consultas o transformaciones, declara las variables auxiliares antes de asignar el resultado final. También puedes ejecutar una expresión Prisma sola o mostrar resultados con `console.log()` y `console.table()`. El editor transforma TypeScript antes de ejecutar, pero no comprueba estáticamente los tipos ni califica la respuesta. `prisma` ya está disponible: no hay que importarlo ni crear un cliente. El campo SQL `id_departamento` se llama `idDepartamento` en Prisma.

El progreso cuenta los ejercicios con una ejecución completada, **no** si la respuesta es correcta. Los borradores y el progreso se guardan en el navegador.

## Interior del laboratorio

Angular muestra el catálogo y renderiza los resultados. Si una consulta requiere ejecutar JavaScript, lo hace el navegador en un Web Worker dentro de un marco aislado sin acceso a red. Solo se envían argumentos JSON a la API de Express, escrita en TypeScript (`server/index.ts`). La API admite métodos de lectura sobre los dos modelos y usa una cuenta PostgreSQL de solo lectura. No se admite SQL crudo. Es un laboratorio local con credenciales y datos ficticios, no un servicio para exponer en Internet.

```bash
npm run typecheck
npm test          # comprueba las 57 soluciones con la API y PostgreSQL ya preparados
npm run build
npm run api:dist  # sirve la versión compilada en http://127.0.0.1:3001, con npm start detenido
```

Si editas los enunciados o las pistas en `server/exercises.ts` o los tipos esperados en `server/expected-results.ts`, ejecuta `npm run catalogo` para regenerar el catálogo público sin soluciones.
