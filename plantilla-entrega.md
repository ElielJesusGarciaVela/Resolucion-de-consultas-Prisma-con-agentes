# Actividad Práctica: Resolución de consultas Prisma con OpenCode

- **Asignatura:** Acceso a Datos · 2.º DAM
- **Alumno/a:** Eliel Jesus Garcia Vela
- **Fecha:** 27/12/2026
- **Repositorio / Proyecto:** `prisma-empleados`
- **Modelo(s) gratuito(s) utilizado(s) en OpenCode:** DeepSeek V4.1 Flash 1214 Free

## ¡Para probar los scripts de consultas!:
- npm run consultas:1/2/3/4/5
---

## Bloque A · Consultas sobre una tabla (Ejercicios 01–24)

### Ejercicio 01: Muestra todos los datos de los empleados

1. **Pregunta**
   - **Número:** 01
   - **Enunciado:** Muestra todos los datos de los empleados.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 01: "Muestra todos los datos de los empleados". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados: Empleado[] = await prisma.empleado.findMany();

   return empleados;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué findMany() sin parámetros devuelve el campo idDepartamento pero no incluye automáticamente los datos del modelo Departamento relacionado? ¿Cuál es su equivalencia exacta en SQL?
     - *Resumen de la respuesta / aprendizaje:*
       - idDepartamento se devuelve porque es un campo escalar real mapeado a la columna id_departamento de la tabla empleado. En cambio, departamento es un campo de relación virtual: indica  una asociación con otra tabla, pero no es una columna ni se carga automáticamente. La clave foránea garantiza integridad, no que Prisma haga un JOIN.
       - Por eso findMany() sin parámetros no incluye datos de departamento. Para obtenerlos habría que usar:
       - prisma.empleado.findMany({
       - include: { departamento: true }
       - });
       - Su equivalencia conceptual exacta en SQL es:
       - SELECT id, nif, nombre, apellido1, apellido2, id_departamento
       - FROM empleado;
       - Sin JOIN, seleccionando solo las seis columnas escalares de empleado; idDepartamento aparece como número o null, pero no hay propiedades como departamento.nombre o departamento.presupuesto.
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay a nivel de rendimiento y estructura devuelta entre usar findMany() sin argumentos, usar select o usar include? ¿Qué pasa con los campos que valen null?
     - *Resumen de la respuesta / aprendizaje:*
       - select es preferible cuando no se necesitan todos los campos; los campos no seleccionados no aparecen en el objeto. También permite seleccionar solo algunos campos de la relación con select anidado.
       - include solo debe usarse si se necesitan los datos del departamento. Trae todos sus campos escalares y puede repetir información del mismo departamento.
       - Valores null: no eliminan filas. apellido2 e idDepartamento se conservan como null si se seleccionan. Con include, un empleado sin departamento devuelve departamento: null, no un objeto vacío. Para filtrar por nulos habría que usar where.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-1.png)
7. **Justificación técnica personal**
   - Llama a `prisma.empleado.findMany()` sin filtros ni proyecciones, equivalente a `SELECT * FROM empleado`, devolviendo los 13 registros completos incluidos los campos `null` (`apellido2`, `idDepartamento`). Se elige frente a `select` (innecesario al pedir todos los campos) o `include` (evita cargar datos de `Departamento` que no se piden). Aprendí que Prisma devuelve por defecto todas las columnas escalares pero no las relaciones.

---

### Ejercicio 02: Obtén únicamente el nombre y los dos apellidos de cada empleado

1. **Pregunta**
   - **Número:** 02
   - **Enunciado:** Obtén únicamente el nombre y los dos apellidos de cada empleado.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 02: "Obtén únicamente el nombre y los dos apellidos de cada empleado". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados: Pick<Empleado, 'nombre' | 'apellido1' | 'apellido2'>[] =
   await prisma.empleado.findMany({
       select: {
         nombre: true,
         apellido1: true,
         apellido2: true
       }
   });
   return empleados;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué es mejor usar select en Prisma en lugar de traer todos los campos con findMany() y filtrarlos después con .map() en JavaScript?
     - *Resumen de la respuesta / aprendizaje:*
       - Menos datos y trabajo: Prisma genera SELECT nombre, apellido1, apellido2 FROM empleado, en lugar de traer todos los campos para luego ignorarlos en JavaScript.
       - Mejor rendimiento: menos tráfico de red, menos deserialización en Prisma/Node.js y menos memoria; la base de datos puede beneficiarse de la proyección SQL.
       - Tipado más preciso: el resultado solo contiene las propiedades seleccionadas y TypeScript impide acceder a campos no pedidos.
       - Menos exposición: los campos no seleccionados nunca salen de la base de datos.
       - Más estable: si se añaden columnas nuevas al modelo, no se incluyen automáticamente en la respuesta.
   - **Prompt adicional 2:**
     > ¿Cómo se refleja el uso de select en la consulta SQL generada y en el tipo TypeScript devuelto por Prisma?
     - *Resumen de la respuesta / aprendizaje:*
       - select se refleja en dos niveles:
       - SQL generado: Prisma enumera únicamente las columnas seleccionadas:
       - SELECT "nombre", "apellido1", "apellido2"
       - FROM "empleado";
       - No se consultan id, nif ni id_departamento, y no hay JOIN.
       - Tipo TypeScript devuelto: Prisma infiere exactamente la forma seleccionada:
       - {
       - nombre: string;
       - apellido1: string;
       - apellido2: string | null;
       - }[];
       - Equivalentemente, en el proyecto coincide con:
       - Pick<Empleado, 'nombre' | 'apellido1' | 'apellido2'>[]
       - Los campos no seleccionados no existen en el objeto devuelto, y apellido2 conserva su tipo string | null según el esquema.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-2.png)
7. **Justificación técnica personal**
   - Utiliza `findMany` con `select: { nombre: true, apellido1: true, apellido2: true }`, equivalente a `SELECT nombre, apellido1, apellido2 FROM empleado`. Es mejor que filtrar en JS con `.map()` porque reduce los datos transferidos desde PostgreSQL y TypeScript infiere exactamente el tipo reducido. Aprendí a proyectar solo las columnas necesarias directamente en la consulta.

---

### Ejercicio 03: Extrae los primeros apellidos sin duplicados

1. **Pregunta**
   - **Número:** 03
   - **Enunciado:** Extrae los primeros apellidos sin duplicados.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 03: "Extrae los primeros apellidos sin duplicados". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
     select: { apellido1: true },
     distinct: ['apellido1'],
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo funciona distinct: ['apellido1'] en Prisma? ¿Utiliza SELECT DISTINCT en PostgreSQL o lo resuelve en memoria, y por qué pide combinarlo con select?
     - *Resumen de la respuesta / aprendizaje:*
       - Cómo funciona: distinct: ['apellido1'] es una opción de findMany. Prisma ejecuta la consulta (proyectada según select) y elimina las filas repetidas según los campos indicados en distinct, conservando una sola fila por cada valor distinto de apellido1 (o por cada combinación si se pasan varios campos). Sin orderBy, la fila/orden que se conserva no está garantizado.
       - ¿Usa SELECT DISTINCT en PostgreSQL? Por defecto no. En la configuración de este proyecto, Prisma hace un SELECT normal y deduplica después en memoria (en su motor de consultas); no genera SELECT DISTINCT. Conceptualmente equivale a:
       - SELECT DISTINCT apellido1 FROM empleado;
       - Si se quisiera que la deduplicación la hiciera PostgreSQL sin SQL crudo, se podría usar groupBy({ by: ['apellido1'] }), que sí genera GROUP BY.
       - ¿Por qué combinarlo con select? Porque distinct solo filtra filas, no columnas. Sin select, Prisma devolvería empleados completos (id, nif, nombre, apellido2, idDepartamento…) conservando uno arbitrario por apellido. Con select: { apellido1: true } se trae únicamente la columna necesaria, se reduce el tráfico y el tipo devuelto es exactamente { apellido1: string }[]. Además, al estar el campo de distinct incluido en la proyección, el resultado coincide sin ambigüedad con «primeros apellidos sin duplicados».
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay entre usar distinct en Prisma frente a usar new Set(...) en JavaScript sobre el resultado de findMany?
     - *Resumen de la respuesta / aprendizaje:*
       - Idea clave: con los mismos datos, ambas opciones eliminan duplicados y en este proyecto tienen un coste de base de datos parecido (ninguna delega el DISTINCT en PostgreSQL). La diferencia está en que Prisma distinct es declarativo, mantiene el tipado y el formato de objeto esperado, y reduce las filas antes de entregarlas a JavaScript; Set es más manual, obliga a transformar el resultado y consume memoria en la aplicación con todas las filas repetidas. Para una deduplicación simple sobre campos escalares, distinct con select es más limpio; Set resulta útil si la deduplicación depende de una transformación calculada en JS.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image.png)
7. **Justificación técnica personal**
   - Combina `select: { apellido1: true }` con `distinct: ['apellido1']` en `findMany` para eliminar repeticiones (como "Romero", "Vega" o "Ruiz"). Frente a usar `Set` en JS, `distinct` en Prisma es más declarativo y mantiene el tipado, aunque internamente Prisma deduplica en su motor de consultas (en memoria) tras el `SELECT` y no mediante `SELECT DISTINCT` en PostgreSQL. Aprendí cómo actúa `distinct` junto con `select`.

---

### Ejercicio 04: Muestra los identificadores de departamento que aparecen en los empleados, sin repetición (incluye null si existe)

1. **Pregunta**
   - **Número:** 04
   - **Enunciado:** Muestra los identificadores de departamento que aparecen en los empleados, sin repetición (incluye null si existe).
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 04: "Muestra los identificadores de departamento que aparecen en los empleados, sin repetición (incluye null si existe)". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.empleado.findMany({
       select: { idDepartamento: true },
       distinct: ['idDepartamento'],
       orderBy: { idDepartamento: 'asc' },
   });

   return departamentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo trata distinct: ['idDepartamento'] los valores null? ¿Agrupa todos los null en uno solo o los repite?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma trata null como un valor más a efectos de distinct: todos los empleados con idDepartamento: null se consideran duplicados entre sí.
       - Por tanto, agrupa todos los null en un único resultado { "idDepartamento": null }; no lo repite una vez por empleado ni lo elimina.
       - Si no hubiera ningún empleado sin departamento, simplemente no aparecería ningún elemento null en el array.
       - Es el mismo comportamiento conceptual que SELECT DISTINCT id_departamento FROM empleado en PostgreSQL, donde los NULL se consideran iguales para deduplicar.
       - Sin orderBy, la posición del null en el array no está garantizada.
   - **Prompt adicional 2:**
     > ¿Qué diferencia habría si quisiéramos excluir los null o si usáramos groupBy en lugar de distinct?
     - *Resumen de la respuesta / aprendizaje:*
       - Excluir los null: basta añadir where: { idDepartamento: { not: null } } a la consulta con distinct (antes de deduplicar). El array deja de incluir { idDepartamento: null }. Es el equivalente a SELECT DISTINCT id_departamento FROM empleado WHERE id_departamento IS NOT NULL. Filtrar después en JS con .filter() también funciona, pero es menos eficiente porque se trae el null y se descarta en la aplicación.
       - Usar groupBy en lugar de distinct:
       - await prisma.empleado.groupBy({
       - by: ['idDepartamento'],
       - where: { idDepartamento: { not: null } }, // opcional
       - orderBy: { idDepartamento: 'asc' },
       - });
       - groupBy sí genera un GROUP BY real en PostgreSQL (la deduplicación ocurre en la base de datos), mientras que distinct de Prisma deduplica en el query engine/memoria, no con SELECT DISTINCT.
       - También agrupa todos los null en un único grupo { idDepartamento: null }, salvo que se excluyan con where (o having).
       - Devuelve un array de objetos con el campo by (y los agregados si se piden, p. ej. _count: { _all: true } para saber cuántos empleados hay por departamento).
       - Es más verboso y orientado a agregaciones; si solo quieres valores únicos, distinct es más directo. Para contar empleados por departamento o filtrar grupos, groupBy es la opción adecuada.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-3.png)
7. **Justificación técnica personal**
   - Usa `findMany` con `select: { idDepartamento: true }` y `distinct: ['idDepartamento']`, devolviendo los IDs del 1 al 5 y un único `null` por los empleados sin departamento. Es más directo que `groupBy` porque no requiere agregaciones. Aprendí que `distinct` conserva `null` como un valor único más.

---

### Ejercicio 05: Construye una columna de nombre completo, sin escribir «null» si falta un apellido

1. **Pregunta**
   - **Número:** 05
   - **Enunciado:** Construye una columna de nombre completo, sin escribir «null» si falta un apellido.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 05: "Construye una columna de nombre completo, sin escribir «null» si falta un apellido". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados = await prisma.empleado.findMany({
       select: { nombre: true, apellido1: true, apellido2: true },
   });

   const nombres = empleados.map(({ nombre, apellido1, apellido2 }) => ({
         nombreCompleto: [nombre, apellido1, apellido2].filter(Boolean).join(' '),
   }));

   return nombres;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué Prisma Client no permite concatenar columnas directamente en un select (como CONCAT_WS en SQL) y es necesario hacerlo en TypeScript con .map()?
     - *Resumen de la respuesta / aprendizaje:*
       - En Prisma Client, select solo sirve para proyectar campos y relaciones del modelo (elegir qué columnas traer), no para introducir expresiones SQL arbitrarias como CONCAT_WS, UPPER, etc. No existe una opción para escribir una columna calculada con funciones de base de datos dentro de select.
       - Es una decisión de diseño de Prisma: mantener una API declarativa, tipada y generada a partir del esquema, independiente del motor SQL concreto. Por eso el resultado de select se corresponde con campos del modelo, no con expresiones SQL.
       - Prisma sí ofrece algunas operaciones de agregación (count, aggregate, groupBy, _count, etc.), pero no concatenación de columnas ni funciones escalares en select.
       - Para usar CONCAT_WS en la base de datos habría que recurrir a SQL crudo ($queryRaw), que la actividad no permite. La alternativa sin SQL crudo es traer los campos necesarios con select y construir nombreCompleto en TypeScript con .map() y .filter(Boolean).join(' ').
       - Esa transformación en JS/TS es sencilla, segura y con bajo coste aquí, porque solo se seleccionan tres columnas y se evita escribir SQL manual. La consulta SQL real de Prisma es solo SELECT nombre, apellido1, apellido2 FROM empleado; la concatenación ocurre después en la aplicación.
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay entre usar [nombre, apellido1, apellido2].filter(Boolean).join(' ') frente a concatenar strings con operadores ternarios o ?? ''?
     - *Resumen de la respuesta / aprendizaje:*
       - [nombre, apellido1, apellido2].filter(Boolean).join(' ')
       - Trata los tres campos de forma uniforme y elimina cualquier valor ausente (null, undefined o cadena vacía).
       - Inserta un solo espacio solo entre las partes que existen: "Mario León", sin espacios sobrantes ni al principio ni al final.
       - Es concisa, declarativa y fácil de ampliar si se añadiera otro campo.
       - En este modelo encaja perfectamente porque apellido2 es el único campo opcional.
       - Concatenar con ?? '', por ejemplo nombre + ' ' + apellido1 + ' ' + (apellido2 ?? ''):
       - Sustituye null por cadena vacía, pero deja el separador: produce "Mario León " con espacio final. Si el campo ausente estuviera en medio, dejaría espacios dobles.
       - .trim() arregla espacios al principio/final, pero no los dobles interiores.
       - Además ?? solo cubre null/undefined, no una cadena vacía.
       - Concatenar con ternarios, por ejemplo `${nombre} ${apellido1}${apellido2 ? ` ${apellido2}` : ''}`:
       - Evita espacios sobrantes, pero es más verboso y obliga a decidir manualmente dónde va cada separador según qué campo falte.
       - Es más frágil si cambian los campos opcionales o si hay más de uno.
       - Conclusión: filter(Boolean).join(' ') es la opción más limpia y general para este caso; los ternarios o ?? '' funcionan, pero requieren cuidado extra con los espacios y son menos declarativos.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-4.png)
7. **Justificación técnica personal**
   - Primero obtiene `nombre`, `apellido1` y `apellido2` con `select` en `findMany`, y después transforma el array en TypeScript con `.map()` filtrando los valores nulos antes de unir con espacios (`filter(Boolean).join(' ')`). Se hace así porque Prisma no tiene funciones de cadena en `select` sin usar SQL crudo. Aprendí a combinar proyección en Prisma con transformación limpia en JS/TS.

---

### Ejercicio 06: Presenta el nombre completo en mayúsculas y, en otra columna, en minúsculas

1. **Pregunta**
   - **Número:** 06
   - **Enunciado:** Presenta el nombre completo en mayúsculas y, en otra columna, en minúsculas.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 06: "Presenta el nombre completo en mayúsculas y, en otra columna, en minúsculas". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados = await prisma.empleado.findMany({
       select: { nombre: true, apellido1: true, apellido2: true },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });

   const nombres = empleados.map(({ nombre, apellido1, apellido2 }) => {
       const completo = [nombre, apellido1, apellido2].filter(Boolean).join(' ');
       return {
         mayusculas: completo.toUpperCase(),
         minusculas: completo.toLowerCase(),
       };
   });

   return nombres;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Existe alguna función en Prisma Client equivalente a UPPER() o LOWER() de SQL para transformar los datos antes de recibirlos?
     - *Resumen de la respuesta / aprendizaje:*
       - No: Prisma Client no tiene equivalentes a UPPER(), LOWER() o CONCAT_WS() para transformar valores dentro de un select en consultas normales de modelos.
       - select solo elige qué campos y relaciones devolver; las transformaciones de cadenas deben hacerse después en TypeScript con .map(), .toUpperCase() y .toLowerCase().
       - mode: 'insensitive' solo sirve para filtros en where (comparación sin distinguir mayúsculas), no para transformar resultados.
       - Prisma sí ofrece agregaciones (count, aggregate, groupBy, _sum, _avg, _min, _max), pero no funciones escalares de cadena.
       - La única forma de usar UPPER()/LOWER() en la base sería con SQL crudo ($queryRaw), que la actividad no permite. Las extensiones con campos calculados también calcularían en JavaScript, no en SQL.
   - **Prompt adicional 2:**
     > ¿Por qué conviene construir primero el nombre completo sin nulos y luego aplicar .toUpperCase() y .toLowerCase() en el mismo .map()?
     - *Resumen de la respuesta / aprendizaje:*
       - Conviene calcular primero completo = [nombre, apellido1, apellido2].filter(Boolean).join(' ') para centralizar en un solo lugar la eliminación de null/vacíos y el espaciado correcto.
       - Así se evita repetir esa lógica dos veces (una para mayúsculas y otra para minúsculas), reduciendo errores y código duplicado.
       - Ambas columnas (mayusculas y minusculas) parten exactamente de la misma cadena base, por lo que son coherentes y solo difieren en el uso de .toUpperCase() y .toLowerCase().
       - Al hacerlo dentro del mismo .map() se recorre el array una sola vez y se devuelve directamente el objeto { mayusculas, minusculas }.
       - Aplicar las transformaciones después de quitar los nulos evita que aparezca "null" o "NULL" y que queden espacios sobrantes; además, join(' ') devuelve un string, por lo que .toUpperCase()/.toLowerCase() se aplican de forma directa y segura.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-5.png)
7. **Justificación técnica personal**
   - Recupera `nombre`, `apellido1` y `apellido2` con `select`, construye el nombre completo omitiendo `null` en TypeScript y genera un objeto con dos propiedades aplicando `.toUpperCase()` y `.toLowerCase()`. Al no existir funciones SQL `UPPER`/`LOWER` en `select` de Prisma sin `$queryRaw`, esta transformación en memoria es la solución adecuada. Aprendí a derivar múltiples columnas calculadas en una sola pasada de `.map()`.

---

### Ejercicio 07: Separa cada NIF de prueba en su parte numérica y su letra final; conserva el identificador del empleado

1. **Pregunta**
   - **Número:** 07
   - **Enunciado:** Separa cada NIF de prueba en su parte numérica y su letra final; conserva el identificador del empleado.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 07: "Separa cada NIF de prueba en su parte numérica y su letra final; conserva el identificador del empleado". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados = await prisma.empleado.findMany({
       select: { id: true, nif: true },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });

   const nifs = empleados.map(({ id, nif }) => ({
         id,
         numero: nif.slice(0, -1),
         letra: nif.slice(-1),
   }));

   return nifs;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cuál es la forma más segura en TypeScript de separar la parte numérica y la letra final de un NIF (por ejemplo usando slice(0, -1) y slice(-1) frente a expresiones regulares)?
     - *Resumen de la respuesta / aprendizaje:*
       - slice(0, -1) y slice(-1) son simples y rápidos, pero no validan: si el NIF está vacío o mal formado, devuelven partes incorrectas sin avisar. Sirven para este ejercicio porque los datos del seed son válidos.
       - Una expresión regular ancorada como /^(\d{8})([A-Z])$/ valida y extrae a la vez la parte numérica y la letra; si no coincide, se puede lanzar un error o descartar el dato.
       - La opción más segura en TypeScript es usar la regex con exec() y comprobar match antes de acceder a los grupos de captura.
       - En ambos casos la parte numérica debe mantenerse como string para no perder los ceros iniciales.
       - Para este laboratorio basta slice; para datos reales o no garantizados, es preferible validar con regex (y, si se tratara de NIF reales, considerar NIE y letra de control).
   - **Prompt adicional 2:**
     > ¿Conviene mantener la parte numérica como string (para no perder ceros a la izquierda en '00000001A') o convertirla a Number?
     - *Resumen de la respuesta / aprendizaje:*
       - Conviene mantener la parte numérica como string: los ceros a la izquierda forman parte del identificador ("00000001"), no de una cantidad numérica.
       - Convertirla a Number los perdería: Number("00000001") devuelve 1, y habría que volver a usar padStart() para reconstruir el formato original.
       - El tipo esperado del ejercicio es { id: number; numero: string; letra: string }[], y tanto slice() como una regex ya devuelven string sin conversión adicional.
       - Además, el NIF es un identificador, no un valor con el que se vayan a hacer operaciones aritméticas; conservarlo como texto evita errores y mantiene la información exacta.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-6.png)
7. **Justificación técnica personal**
   - Obtiene `id` y `nif` mediante `select` en `findMany` y luego divide `nif` en TypeScript (`slice(0, -1)` para los 8 dígitos y `slice(-1)` para la letra). Es preferible conservar los dígitos como texto para no perder los ceros iniciales de los NIF de prueba. Aprendí que Prisma delega las manipulaciones de subcadenas a TypeScript.

---

### Ejercicio 08: Calcula el saldo disponible de cada departamento: presupuesto menos gastos

1. **Pregunta**
   - **Número:** 08
   - **Enunciado:** Calcula el saldo disponible de cada departamento: presupuesto menos gastos.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 08: "Calcula el saldo disponible de cada departamento: presupuesto menos gastos". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       select: { id: true, nombre: true, presupuesto: true, gastos: true },
       orderBy: { id: 'asc' },
   });

   const saldos = departamentos.map(({ id, nombre, presupuesto, gastos }) => ({
         id,
         nombre,
         saldo: presupuesto - gastos,
   }));

   return saldos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué Prisma Client no permite hacer operaciones aritméticas entre columnas (como presupuesto - gastos) dentro de select sin usar SQL crudo?
     - *Resumen de la respuesta / aprendizaje:*
       - En Prisma Client, select solo proyecta campos y relaciones del modelo; no admite expresiones ni operaciones entre columnas como presupuesto - gastos.
       - Es una decisión de diseño para mantener una API declarativa, tipada y generada desde el esquema, independiente del SQL y del motor de base de datos.
       - Las agregaciones (_sum, _avg, _min, _max, _count) solo están disponibles en operaciones como aggregate o groupBy; no en select como cálculos por fila.
       - Para hacer la resta en la base de datos habría que usar SQL crudo ($queryRaw), como SELECT id, nombre, presupuesto - gastos AS saldo FROM departamento, pero la actividad no lo permite.
       - Sin SQL crudo, la alternativa es traer presupuesto y gastos con select y calcular saldo en TypeScript con .map(), lo cual es sencillo y seguro.
   - **Prompt adicional 2:**
     > ¿Qué ocurre con el departamento I+D (presupuesto 375000, gastos 380000) y Publicidad (0 y 1000)? ¿Es correcto que el saldo salga negativo?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí, el saldo negativo es correcto: la consulta calcula literalmente presupuesto - gastos.
       - I+D: 375000 - 380000 = -5000 (gasta 5000 más de su presupuesto).
       - Publicidad: 0 - 1000 = -1000 (tiene gastos sin presupuesto asignado).
       - El esquema no impide que gastos > presupuesto; el negativo indica déficit, no un error, y SQL devuelve exactamente los mismos valores.
       - Solo se cambiaría si se pidiera una regla de negocio concreta (por ejemplo, Math.max(0, ...) o filtrar), pero el ejercicio no la establece.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-7.png)
7. **Justificación técnica personal**
   - Consulta los departamentos (`id`, `nombre`, `presupuesto`, `gastos`) con `findMany` y calcula `saldo: presupuesto - gastos` mediante `.map()` en TypeScript. Como Prisma no soporta columnas calculadas aritméticas en `select`, calcularlo en TS mantiene el tipado estricto y evita SQL crudo. Aprendí a proyectar campos calculados en memoria manteniendo los datos originales.

---

### Ejercicio 09: Ordena los departamentos por saldo disponible, de menor a mayor

1. **Pregunta**
   - **Número:** 09
   - **Enunciado:** Ordena los departamentos por saldo disponible, de menor a mayor.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 09: "Ordena los departamentos por saldo disponible, de menor a mayor". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       select: { id: true, nombre: true, presupuesto: true, gastos: true },
   });

   const saldos = departamentos.map(({ id, nombre, presupuesto, gastos }) => ({
         id,
         nombre,
         saldo: presupuesto - gastos,
   }));

   return saldos.sort((a, b) => a.saldo - b.saldo);
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Se puede ordenar en orderBy de Prisma por un campo calculado (presupuesto - gastos) o hay que ordenar en JavaScript con .sort()?
     - *Resumen de la respuesta / aprendizaje:*
       - No: orderBy de Prisma Client solo admite campos escalares del modelo (y relaciones), no expresiones calculadas como presupuesto - gastos.
       - Tampoco sirve ordenar por presupuesto o gastos por separado, porque el orden de la diferencia no coincide con el de ninguna de las dos columnas.
       - Por eso hay que obtener los campos con findMany, calcular saldo en TypeScript y ordenar con .sort((a, b) => a.saldo - b.saldo).
       - La alternativa sería usar SQL crudo con ORDER BY presupuesto - gastos, pero la actividad no lo permite.
   - **Prompt adicional 2:**
     > ¿Por qué es recomendable usar [...lista].sort(...) o ordenar el array nuevo devuelto por .map() en lugar de mutar el array original sin control?
     - *Resumen de la respuesta / aprendizaje:*
       - Array.prototype.sort() muta el array original. Ordenar directamente departamentos cambiaría el orden de los datos devueltos por Prisma y podría afectar a otros usos posteriores de esa misma variable.
       - En este ejercicio no hay problema porque saldos es un array nuevo creado por .map(); ordenarlo no modifica departamentos, solo el nuevo array de objetos calculados.
       - Si ya se tiene un array que no se quiere alterar, [...lista].sort(...) crea una copia superficial y ordena la copia, dejando intacto el original.
       - Evitar mutaciones innecesarias hace el código más predecible, seguro ante reutilización de datos y fácil de depurar.
       - Además, conviene pasar siempre un comparador numérico ((a, b) => a.saldo - b.saldo); sin él, .sort() ordena como texto y daría resultados incorrectos con números negativos o de distinta longitud.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-8.png)
7. **Justificación técnica personal**
   - Calcula primero el saldo disponible (`presupuesto - gastos`) con `.map()` tras el `findMany` y luego ordena ascendentemente con `.sort((a, b) => a.saldo - b.saldo)`. No se puede usar `orderBy` de Prisma porque `saldo` no es una columna de la tabla. Aprendí que cuando un criterio de ordenación depende de una operación entre columnas, debe hacerse en TypeScript.

---

### Ejercicio 10: Ordena los nombres de departamentos de A a Z y después de Z a A

1. **Pregunta**
   - **Número:** 10
   - **Enunciado:** Ordena los nombres de departamentos de A a Z y después de Z a A.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 10: "Ordena los nombres de departamentos de A a Z y después de Z a A". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const select = { nombre: true };

   const ascendente = await prisma.departamento.findMany({
       select,
       orderBy: { nombre: 'asc' },
   });

   const descendente = await prisma.departamento.findMany({
       select,
       orderBy: { nombre: 'desc' },
   });

   const ordenados: {
     ascendente: Pick<Departamento, 'nombre'>[];
     descendente: Pick<Departamento, 'nombre'>[];
   } = { ascendente, descendente };

   return ordenados;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre hacer dos consultas con orderBy: { nombre: 'asc' } y orderBy: { nombre: 'desc' } frente a traer una vez y usar .reverse() o localeCompare() en JS?
     - *Resumen de la respuesta / aprendizaje:*
       - Dos consultas con orderBy asc y desc: la ordenación la hace PostgreSQL según su colación; es declarativa, clara y equivalente al SQL esperado. Tiene dos viajes a la base de datos y dos lecturas, aunque con 7 filas el coste es irrelevante.
       - Una consulta y .reverse(): un solo viaje y garantiza el orden inverso exacto del ascendente. Hay que evitar mutar el array original: usar [...ascendente].reverse() o toReversed(). Si hubiera empates con orden secundario, el inverso podría no coincidir con un ORDER BY ... DESC definido explícitamente.
       - Una consulta y localeCompare() en JS: permite controlar reglas locales (por ejemplo, español), pero puede diferir de la colación de PostgreSQL en tildes, mayúsculas, ñ o signos como I+D. Además, .sort() muta el array y la ordenación se hace en la aplicación, no en la base.
       - Consistencia: dos consultas separadas podrían, en teoría, leer estados distintos si los datos cambian entre ambas; una sola consulta y luego invertir o copiar garantiza trabajar sobre el mismo resultado.
       - Recomendación: usar orderBy en la base es lo más natural y fiel al ejercicio; si se busca eficiencia con un único viaje, una consulta ascendente y una copia invertida es correcta. localeCompare() solo conviene si se necesita un orden local específico distinto al de la base de datos. En estos datos los tres enfoques producen el mismo resultado.
   - **Prompt adicional 2:**
     > ¿Cómo ordena PostgreSQL las tildes o mayúsculas/minúsculas frente a la ordenación por defecto de JavaScript?
     - *Resumen de la respuesta / aprendizaje:*
       - PostgreSQL ordena según la colación de la base de datos o de la columna (LC_COLLATE/ICU):
       - Con colación C o C.UTF-8 (habitual en contenedores), ordena por bytes/códigos: mayúsculas antes que minúsculas y las letras con tilde suelen quedar lejos de su letra base (a menudo después de z).
       - Con una colación lingüística como es_ES.UTF-8 o ICU es, las tildes y mayúsculas se tratan como diferencias secundarias: á queda junto a a, mayúsculas/minúsculas se agrupan y ñ va después de n.
       - La colación real se puede consultar con SHOW lc_collate; o SELECT datcollate FROM pg_database WHERE datname = current_database();; en este laboratorio, al usar la imagen Alpine con solo --encoding=UTF8, conviene no asumir ordenación lingüística española.
       - JavaScript con .sort() sin comparador ordena por unidades UTF-16 (orden de código):
       - No es lingüístico: mayúsculas antes que minúsculas (Z antes que a) y tildes después de las letras ASCII (Árbol quedaría después de zapato).
       - Tampoco ordena bien números si se convierten a texto ("10" antes que "2").
       - JavaScript con localeCompare('es') o Intl.Collator('es') sí aplica reglas lingüísticas: tildes cerca de su letra base, ñ después de n y opciones como sensitivity o numeric. Aun así, el resultado puede no coincidir exactamente con la colación de PostgreSQL porque son implementaciones y configuraciones distintas.
       - Conclusión: para ordenar textos de forma coherente con la base de datos, usa orderBy en Prisma/PostgreSQL; si ordenas en JS y quieres reglas del español, usa localeCompare('es') explícitamente, nunca el .sort() por defecto. En los nombres de departamento del seed no hay tildes ni minúsculas, por lo que las diferencias no se aprecian en este ejercicio.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-9.png)
7. **Justificación técnica personal**
   - Utiliza `findMany` con `orderBy: { nombre: 'asc' }` y otra con `orderBy: { nombre: 'desc' }` (o invirtiendo en JS), equivalente a `ORDER BY nombre ASC/DESC`. Usar `orderBy` delega la ordenación al motor de base de datos respetando su *collation*. Aprendí la sintaxis de ordenación ascendente y descendente en Prisma.

---

### Ejercicio 11: Ordena a los empleados por apellido1, apellido2 y nombre, de forma ascendente

1. **Pregunta**
   - **Número:** 11
   - **Enunciado:** Ordena a los empleados por apellido1, apellido2 y nombre, de forma ascendente.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 11: "Ordena a los empleados por apellido1, apellido2 y nombre, de forma ascendente". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       orderBy: [
         { apellido1: 'asc' },
         { apellido2: 'asc' },
         { nombre: 'asc' },
       ],
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué en Prisma hay que pasar un array de objetos en orderBy: [{ apellido1: 'asc' }, { apellido2: 'asc' }, { nombre: 'asc' }] en lugar de un único objeto con las tres claves?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma admite un objeto para ordenar por un campo o un array de objetos para ordenar por varios campos con prioridad. La posición en el array marca el orden: primero apellido1, luego apellido2 y por último nombre.
       - Con un único objeto { apellido1: 'asc', apellido2: 'asc', nombre: 'asc' }, el orden de los criterios dependería del orden de inserción de las propiedades en JavaScript, algo accidental y no garantizado por el sistema de tipos ni por Prisma.
       - El array es explícito, legible y robusto: deja claro qué campo es el criterio principal y cuáles son los desempates, incluso si se reordenan propiedades o se construye el objeto dinámicamente.
       - Además, el array facilita combinar direcciones distintas (asc/desc) y opciones por campo (como nulls) sin ambigüedad.
       - Por eso la forma recomendada para ordenar por varios campos es orderBy: [{ apellido1: 'asc' }, { apellido2: 'asc' }, { nombre: 'asc' }].
   - **Prompt adicional 2:**
     > ¿En qué posición coloca PostgreSQL los empleados con apellido2 = null al ordenar ascendentemente? ¿Se puede controlar con nulls: 'first' | 'last'?
     - *Resumen de la respuesta / aprendizaje:*
       - En PostgreSQL, al ordenar de forma ascendente, los NULL se colocan por defecto al final (NULLS LAST). En descendente, por defecto van primero (NULLS FIRST).
       - En el ejercicio, dentro de apellido1: 'Ruiz', Pablo (apellido2: 'Díaz') aparece antes que Sara (apellido2: null).
       - Sí se puede controlar explícitamente en SQL con ORDER BY apellido2 ASC NULLS FIRST o NULLS LAST.
       - En Prisma 6.19 también se puede controlar en orderBy, usando la forma extendida para campos opcionales:
       - orderBy: [
       - { apellido1: 'asc' },
       - { apellido2: { sort: 'asc', nulls: 'first' } }, // o 'last'
       - { nombre: 'asc' },
       - ]
       - Si se usa la forma abreviada { apellido2: 'asc' }, se aplica el comportamiento predeterminado de PostgreSQL: NULLS LAST en ascendente. Con nulls: 'first', Sara (null) iría antes que Pablo ('Díaz').
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-10.png)
7. **Justificación técnica personal**
   - Pasa un array en `orderBy` (`[{ apellido1: 'asc' }, { apellido2: 'asc' }, { nombre: 'asc' }]`) para garantizar la prioridad exacta de desempate entre columnas, equivalente a `ORDER BY apellido1 ASC, apellido2 ASC, nombre ASC`. Aprendí que los objetos en JS no garantizan orden de claves para Prisma en consultas compuestas, por eso se usa un array.

---

### Ejercicio 12: Selecciona los tres departamentos con mayor presupuesto y los tres con menor presupuesto

1. **Pregunta**
   - **Número:** 12
   - **Enunciado:** Selecciona los tres departamentos con mayor presupuesto y los tres con menor presupuesto.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 12: "Selecciona los tres departamentos con mayor presupuesto y los tres con menor presupuesto". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const mayores = await prisma.departamento.findMany({
       orderBy: [{ presupuesto: 'desc' }, { id: 'asc' }],
       take: 3,
   });

   const menores = await prisma.departamento.findMany({
       orderBy: [{ presupuesto: 'asc' }, { id: 'asc' }],
       take: 3,
   });

   const extremos: { mayores: Departamento[]; menores: Departamento[] } = {
     mayores,
     menores,
   };

   return extremos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo funcionan juntos orderBy y take: 3 en Prisma, y cuál es su equivalente en SQL (LIMIT 3)?
     - *Resumen de la respuesta / aprendizaje:*
       - En Prisma, orderBy define el orden de las filas y take: 3 limita el resultado a las tres primeras después de ordenar.
       - Se pueden combinar en un solo findMany:
       - await prisma.departamento.findMany({
       - orderBy: [{ presupuesto: 'desc' }, { id: 'asc' }],
       - take: 3,
       - });
       - El equivalente conceptual en PostgreSQL es:
       - SELECT *
       - FROM departamento
       - ORDER BY presupuesto DESC, id ASC
       - LIMIT 3;
       - SQL aplica lógicamente primero ORDER BY y luego LIMIT; por eso take selecciona las tres primeras filas ya ordenadas. Si se añadiera skip, Prisma lo traduce a OFFSET antes del límite.
       - take sin orderBy devuelve tres filas cualesquiera, sin orden garantizado; para que el resultado sea determinista conviene ordenar, añadiendo id como desempate si puede haber valores repetidos.
       - Al hacerlo en la consulta Prisma, la limitación se ejecuta en la base de datos, no después de traer todos los registros a JavaScript.
   - **Prompt adicional 2:**
     > Si dos departamentos empatan en presupuesto (como Proyectos y Publicidad con 0 €), ¿qué pasa al usar take: 3? ¿Cómo garantiza un desempate determinista?
     - *Resumen de la respuesta / aprendizaje:*
       - Si solo se usa orderBy: { presupuesto: 'asc' } con take: 3, los departamentos empatados en 0 (Proyectos y Publicidad) tienen un orden relativo no garantizado: PostgreSQL puede devolverlos en cualquier orden y LIMIT 3 toma las filas en el orden que reciba.
       - En este caso ambos entran en el top 3 de menores, pero podrían aparecer intercambiados; si el empate ocurriera justo en el corte del LIMIT, además podría variar qué departamento queda incluido.
       - Para garantizar un orden determinista se añade un segundo criterio único, normalmente la clave primaria:
       - orderBy: [{ presupuesto: 'asc' }, { id: 'asc' }],
       - take: 3,
       - Como id es único, el orden total queda definido: Proyectos (id: 6) siempre antes que Publicidad (id: 7), y el resultado de take: 3 es estable y reproducible.
       - El desempate se aplica igual que en SQL: ORDER BY presupuesto ASC, id ASC LIMIT 3.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-11.png)
7. **Justificación técnica personal**
   - Realiza dos consultas `findMany` con `take: 3`: una con `orderBy: [{ presupuesto: 'desc' }, { id: 'asc' }]` (los 3 mayores) y otra con `orderBy: [{ presupuesto: 'asc' }, { id: 'asc' }]` (los 3 menores), usando `id` como desempate determinista. Es más eficiente que traer toda la tabla y cortar en JS porque PostgreSQL aplica `LIMIT 3`. Aprendí a combinar `orderBy` y `take` para obtener top-N registros.

---

### Ejercicio 13: Selecciona los dos departamentos con mayor gasto y los dos con menor gasto

1. **Pregunta**
   - **Número:** 13
   - **Enunciado:** Selecciona los dos departamentos con mayor gasto y los dos con menor gasto.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 13: "Selecciona los dos departamentos con mayor gasto y los dos con menor gasto". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const mayores = await prisma.departamento.findMany({
       orderBy: [{ gastos: 'desc' }, { id: 'asc' }],
       take: 2,
   });

   const menores = await prisma.departamento.findMany({
       orderBy: [{ gastos: 'asc' }, { id: 'asc' }],
       take: 2,
   });

   const extremos: { mayores: Departamento[]; menores: Departamento[] } = {
     mayores,
     menores,
   };

   return extremos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Se pueden lanzar las dos consultas en paralelo con Promise.all() en lugar de esperar una tras otra con await? ¿Qué ventaja tiene?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí, las dos consultas son independientes y findMany devuelve una Promise, así que pueden ejecutarse en paralelo con Promise.all():
       - const [mayores, menores] = await Promise.all([
       - prisma.departamento.findMany({
       - orderBy: [{ gastos: 'desc' }, { id: 'asc' }],
       - take: 2,
       - }),
       - prisma.departamento.findMany({
       - orderBy: [{ gastos: 'asc' }, { id: 'asc' }],
       - take: 2,
       - }),
       - ]);
       - Ventaja principal: se reduce el tiempo total de espera, porque ambas consultas se lanzan a la vez y el tiempo ronda el máximo de las dos en lugar de la suma de ambas. Con dos await secuenciales, la segunda no empieza hasta terminar la primera.
       - Caveats: consume dos conexiones del pool simultáneamente (con un pool muy limitado o bajo carga podría no haber ganancia), y Promise.all rechaza en cuanto falla una promesa aunque la otra siga ejecutándose. Además, no garantiza una instantánea consistente entre ambas lecturas si los datos cambian; para eso habría que usar una transacción.
       - Para este laboratorio de solo lectura y pocas filas, usar Promise.all() es una optimización válida; secuencial es más simple y suficiente.
   - **Prompt adicional 2:**
     > ¿Cómo se comportaría esta consulta si hubiera menos de 2 departamentos en la base de datos?
     - *Resumen de la respuesta / aprendizaje:*
       - take: 2 es un límite máximo, no una cantidad obligatoria: si hay menos de 2 departamentos, devuelve todos los que existan sin lanzar error.
       - Con 0 departamentos, mayores y menores serían [].
       - Con 1 departamento, ambas listas contendrían ese único departamento (el mismo objeto en las dos).
       - Con 2 departamentos, ambas listas contendrían los dos, ordenados de forma distinta (desc en mayores, asc en menores).
       - No se rellena con null ni undefined; simplemente el array tiene la longitud real disponible.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-12.png)
7. **Justificación técnica personal**
   - Aplica `findMany` con `orderBy: [{ gastos: 'desc' }, { id: 'asc' }]` y `take: 2` para los de mayor gasto, y `orderBy: [{ gastos: 'asc' }, { id: 'asc' }]` con `take: 2` para los de menor gasto (usando `id` como desempate determinista y pudiendo ejecutarse en paralelo con `Promise.all`). Es la forma estándar en Prisma de limitar resultados ordenados. Aprendí a paralelizar consultas independientes y limitar filas con `take`.

---

### Ejercicio 14: Ordenando por id, recupera cinco empleados desde la tercera posición incluida

1. **Pregunta**
   - **Número:** 14
   - **Enunciado:** Ordenando por id, recupera cinco empleados desde la tercera posición incluida.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 14: "Ordenando por id, recupera cinco empleados desde la tercera posición incluida". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       orderBy: { id: 'asc' },
       skip: 2,
       take: 5,
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué para empezar en la tercera posición incluida hay que poner skip: 2 y no skip: 3?
     - *Resumen de la respuesta / aprendizaje:*
       - skip indica cuántas filas descartar, no en qué posición empezar. Es un desplazamiento en base 0.
       - Para incluir la tercera posición hay que saltar las dos anteriores: skip: 2 (omite id 1 y 2) y la primera fila devuelta es id: 3.
       - La fórmula es skip = posición - 1: 1.ª → skip: 0, 2.ª → skip: 1, 3.ª → skip: 2.
       - Con skip: 3 se descartarían tres empleados (id 1, 2 y 3) y el resultado empezaría en la cuarta posición (id: 4).
       - En SQL equivale a OFFSET 2 (con LIMIT 5).
   - **Prompt adicional 2:**
     > ¿Por qué es imprescindible incluir orderBy: { id: 'asc' } cuando se usa paginación con skip y take en PostgreSQL?
     - *Resumen de la respuesta / aprendizaje:*
       - Las tablas de PostgreSQL no tienen un orden garantizado: son conjuntos de filas. Sin ORDER BY, la base puede devolverlas en cualquier orden según el plan de ejecución, índices, paralelismo, actualizaciones o VACUUM.
       - skip y take (OFFSET y LIMIT) se aplican después del orden resultante; sin orderBy, no se sabe qué filas se saltan ni cuáles se devuelven.
       - En paginación esto es grave: dos ejecuciones consecutivas podrían dar órdenes distintos, provocando empleados duplicados entre páginas o empleados omitidos.
       - orderBy: { id: 'asc' } es imprescindible porque id es clave primaria única: define un orden total, estable y reproducible. Así skip: 2, take: 5 siempre devuelve las posiciones 3.ª a 7.ª (id 3 a 7).
       - Si se ordenara por un campo con valores repetidos, también haría falta un desempate único (por ejemplo, añadir id como segundo criterio) para que la paginación sea determinista.
       - En SQL equivalente: ORDER BY id ASC LIMIT 5 OFFSET 2; el ORDER BY es lo que hace que LIMIT/OFFSET tengan un significado estable.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-13.png)
7. **Justificación técnica personal**
   - Usa `findMany({ orderBy: { id: 'asc' }, skip: 2, take: 5 })`, equivalente a `ORDER BY id ASC LIMIT 5 OFFSET 2`. Se pone `skip: 2` porque salta los 2 primeros empleados para empezar justo en el tercero (id 3 al 7). Aprendí cómo funciona la paginación por offset en Prisma y la importancia de ordenar siempre antes de paginar.

---

### Ejercicio 15: Muestra los departamentos con presupuesto de al menos 150 000 €

1. **Pregunta**
   - **Número:** 15
   - **Enunciado:** Muestra los departamentos con presupuesto de al menos 150 000 €.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 15: "Muestra los departamentos con presupuesto de al menos 150 000 €". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         presupuesto: { gte: 150000 },
       },
       orderBy: { id: 'asc' },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre gte y gt en Prisma, y cuál corresponde a "al menos 150 000 €"?
     - *Resumen de la respuesta / aprendizaje:*
       - gte significa greater than or equal: >=, incluye los valores iguales al límite.
       - gt significa greater than: >, excluye los valores iguales al límite.
       - «Al menos 150 000 €» se traduce como presupuesto: { gte: 150000 }; con gt: 150000, Sistemas (presupuesto exactamente 150000) quedaría excluido.
       - De forma análoga, lte es <= (incluye iguales) y lt es < (excluye iguales).
   - **Prompt adicional 2:**
     > ¿Qué departamento de los datos de prueba tiene exactamente 150 000 € y por qué sirve para verificar que el filtro está bien?
     - *Resumen de la respuesta / aprendizaje:*
       - Sistemas (id: 2) tiene exactamente presupuesto: 150000.
       - Sirve como caso límite para comprobar que el filtro está bien: con gte: 150000 (al menos) debe aparecer; con gt: 150000 (más de) debe quedar fuera.
       - Por eso, si se usa gt por error, el resultado pierde a Sistemas y solo devuelve Recursos Humanos e I+D; si se usa gte, aparecen los tres.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-14.png)
7. **Justificación técnica personal**
   - Filtra con `where: { presupuesto: { gte: 150000 } }`, equivalente a `WHERE presupuesto >= 150000`. Se usa `gte` ("greater than or equal") y no `gt` porque "al menos" incluye el extremo (Sistemas con 150 000 € debe aparecer). Aprendí los operadores de comparación numérica de Prisma.

---

### Ejercicio 16: Encuentra los departamentos que han gastado menos de 5 000 €

1. **Pregunta**
   - **Número:** 16
   - **Enunciado:** Encuentra los departamentos que han gastado menos de 5 000 €.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 16: "Encuentra los departamentos que han gastado menos de 5 000 €". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         gastos: { lt: 5000 },
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué operador de Prisma se usa para "menos de" (lt vs lte) y qué departamentos deben salir con los datos de prueba?
     - *Resumen de la respuesta / aprendizaje:*
       - Para «menos de» se usa lt (less than, <), que excluye el valor límite.
       - lte sería «menos o igual que» (<=), e incluiría departamentos con gastos exactamente 5000.
       - Con gastos: { lt: 5000 } deben salir tres departamentos:
       - Contabilidad (id: 4, gastos 3000)
       - Proyectos (id: 6, gastos 0)
       - Publicidad (id: 7, gastos 1000)
       - En los datos de prueba no hay ningún departamento con gastos exactamente 5000, así que lt y lte devolverían los mismos tres; la diferencia se notaría si existiera ese caso límite.
   - **Prompt adicional 2:**
     > ¿Por qué es mejor filtrar en where de Prisma que traer todos los departamentos y usar .filter(d => d.gastos < 5000) en JS?
     - *Resumen de la respuesta / aprendizaje:*
       - Filtrar con where en Prisma traduce la condición a WHERE gastos < 5000 y la ejecuta en PostgreSQL, devolviendo solo las filas que cumplen el filtro.
       - Así se transfieren y almacenan menos datos, se reduce el uso de red y memoria en la aplicación y se aprovechan índices y el optimizador de la base de datos.
       - fetchMany() + .filter(d => d.gastos < 5000) en JS obliga a traer todos los departamentos primero y procesarlos en la aplicación: más tráfico, más memoria y peor escalabilidad con tablas grandes.
       - Además, where es declarativo y se combina limpiamente con select, orderBy, skip, take o agregaciones, y evita código de filtrado repetido en el cliente.
       - En este ejercicio de pocos datos ambos dan el mismo resultado, pero where es la forma correcta y eficiente; .filter() en JS solo sería razonable si el criterio dependiera de un cálculo que Prisma no pueda expresar en la consulta.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-15.png)
7. **Justificación técnica personal**
   - Aplica `where: { gastos: { lt: 5000 } }`, equivalente a `WHERE gastos < 5000`. Es preferible filtrar en el `where` de Prisma que en JavaScript para que PostgreSQL devuelva únicamente las filas que cumplen la condición (Contabilidad, Proyectos y Publicidad). Aprendí la diferencia entre `lt` estricto y `lte`.

---

### Ejercicio 17: Filtra departamentos cuyo presupuesto esté entre 100 000 y 200 000 €, incluidos los extremos

1. **Pregunta**
   - **Número:** 17
   - **Enunciado:** Filtra departamentos cuyo presupuesto esté entre 100 000 y 200 000 €, incluidos los extremos.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 17: "Filtra departamentos cuyo presupuesto esté entre 100 000 y 200 000 €, incluidos los extremos". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         presupuesto: {
           gte: 100000,
           lte: 200000,
         },
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué Prisma no tiene un operador between y en su lugar combina gte y lte en el mismo objeto?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma no incluye un operador between porque su API de filtros es composable: basta combinar en el mismo campo gte y lte (o gt/lt) para expresar cualquier rango.
       - Al agrupar condiciones en el objeto del campo, Prisma las une implícitamente con AND, generando presupuesto >= 100000 AND presupuesto <= 200000, equivalente al BETWEEN inclusivo de SQL.
       - Este diseño es más flexible: permite rangos inclusivos, exclusivos o mixtos (por ejemplo gt + lte), algo que BETWEEN no expresa directamente, y se reutilizan los mismos operadores en todos los campos.
       - También favorece la portabilidad entre conectores de Prisma y el tipado generado a partir del esquema, sin añadir un operador específico de SQL.
       - En PostgreSQL, Prisma genera >= y <= en lugar de BETWEEN; el resultado es el mismo y la base puede aprovechar índices igualmente.
   - **Prompt adicional 2:**
     > ¿Es equivalente poner { presupuesto: { gte: 100000, lte: 200000 } } a usar AND explícito en where?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí, son equivalentes: dentro de un mismo objeto de campo, Prisma combina todas las condiciones con AND implícito.
       - { presupuesto: { gte: 100000, lte: 200000 } } equivale a:
       - {
       - AND: [
       - { presupuesto: { gte: 100000 } },
       - { presupuesto: { lte: 200000 } },
       - ],
       - }
       - Ambos generan en SQL la misma condición: presupuesto >= 100000 AND presupuesto <= 200000, con el mismo resultado y plan de ejecución.
       - La forma implícita es más concisa para varias condiciones sobre un mismo campo; el AND explícito resulta útil para combinar condiciones de campos distintos, construir filtros dinámicamente o mezclar con OR/NOT.
       - No se podría expresar un OR entre gte y lte dentro del mismo objeto de campo; para eso habría que usar OR explícito.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-16.png)
7. **Justificación técnica personal**
   - Usa `where: { presupuesto: { gte: 100000, lte: 200000 } }`, que Prisma traduce a `WHERE presupuesto >= 100000 AND presupuesto <= 200000` (equivalente a `BETWEEN`). Combinar ambas claves en el mismo objeto evita tener que escribir un bloque `AND` redundante. Aprendí a expresar rangos cerrados en Prisma.

---

### Ejercicio 18: Muestra los departamentos cuyo presupuesto esté fuera de ese intervalo

1. **Pregunta**
   - **Número:** 18
   - **Enunciado:** Muestra los departamentos cuyo presupuesto esté fuera de ese intervalo.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 18: "Muestra los departamentos cuyo presupuesto esté fuera de ese intervalo". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         OR: [
           { presupuesto: { lt: 100000 } },
           { presupuesto: { gt: 200000 } },
         ],
       },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre usar OR: [{ presupuesto: { lt: 100000 } }, { presupuesto: { gt: 200000 } }] frente a usar NOT: { presupuesto: { gte: 100000, lte: 200000 } }?
     - *Resumen de la respuesta / aprendizaje:*
       - Para presupuesto no nulo, ambas expresiones son lógicamente equivalentes por las leyes de De Morgan:
       - NOT (presupuesto >= 100000 AND presupuesto <= 200000) = presupuesto < 100000 OR presupuesto > 200000.
       - Ambas excluyen los extremos 100000 y 200000 (no están «fuera» del intervalo) y devuelven los mismos cuatro departamentos del seed: Recursos Humanos, I+D, Proyectos y Publicidad.
       - OR con lt y gt: expresa directamente la condición de «fuera»; es más explícita y fácil de leer sin tener que negar mentalmente.
       - NOT del intervalo: reutiliza la condición del ejercicio anterior y es más concisa, pero exige comprobar bien los operadores internos (gte/lte); un error en ellos o en la negación cambia el resultado.
       - En PostgreSQL el optimizador suele producir un plan equivalente para ambas; la diferencia práctica es principalmente de claridad y mantenimiento. En este caso, OR es algo más directa; NOT es útil si ya se tiene definido el filtro del intervalo.
   - **Prompt adicional 2:**
     > Si presupuesto pudiera ser null, ¿se comportarían igual OR y NOT?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí: con presupuesto nullable, OR y NOT seguirían coincidiendo en el resultado, porque ambos excluyen las filas con null.
       - Con null, las comparaciones NULL < 100000, NULL > 200000, NULL >= 100000 y NULL <= 200000 devuelven UNKNOWN, no TRUE:
       - En OR, UNKNOWN OR UNKNOWN = UNKNOWN, y WHERE descarta lo que no es TRUE.
       - En NOT, NOT (UNKNOWN AND UNKNOWN) = UNKNOWN, y también se descarta.
       - Por tanto, ninguna de las dos expresiones considera que un presupuesto null esté «fuera del intervalo»; simplemente no lo devuelven.
       - Si se quisiera que los null contaran como «fuera», habría que añadir explícitamente una condición para incluirlos, por ejemplo:
       - where: {
       - OR: [
       - { presupuesto: null },
       - { presupuesto: { lt: 100000 } },
       - { presupuesto: { gt: 200000 } },
       - ],
       - }
       - En este modelo presupuesto es Float no nullable, así que el matiz no afecta a los datos actuales.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-17.png)
7. **Justificación técnica personal**
   - Utiliza `OR: [{ presupuesto: { lt: 100000 } }, { presupuesto: { gt: 200000 } }]` o `NOT` sobre el intervalo `[100000, 200000]`, excluyendo los extremos. Al ser `presupuesto` obligatorio en el esquema, ambas opciones devuelven exactamente los mismos 4 departamentos (RRHH, I+D, Proyectos y Publicidad). Aprendí a negar rangos con `OR` y `NOT` en Prisma.

---

### Ejercicio 19: Clasifica los departamentos en tres consultas: gastos superiores, inferiores o iguales al presupuesto

1. **Pregunta**
   - **Número:** 19
   - **Enunciado:** Clasifica los departamentos en tres consultas: gastos superiores, inferiores o iguales al presupuesto.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 19: "Clasifica los departamentos en tres consultas: gastos superiores, inferiores o iguales al presupuesto". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const presupuesto = prisma.departamento.fields.presupuesto;

   const superiores = await prisma.departamento.findMany({
       where: { gastos: { gt: presupuesto } },
   });

   const inferiores = await prisma.departamento.findMany({
       where: { gastos: { lt: presupuesto } },
   });

   const iguales = await prisma.departamento.findMany({
       where: { gastos: { equals: presupuesto } },
   });

   const clasificacion: {
     superiores: Departamento[];
     inferiores: Departamento[];
     iguales: Departamento[];
   } = { superiores, inferiores, iguales };

   return clasificacion;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo permite Prisma comparar dos columnas del mismo modelo entre sí (por ejemplo usando prisma.departamento.fields.presupuesto)? ¿Desde qué versión está disponible?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma expone las referencias de campo mediante prisma.departamento.fields.presupuesto. Eso devuelve un objeto FieldRef que representa la columna presupuesto, no un número.
       - Se usa como valor dentro de filtros de comparación entre campos del mismo modelo:
       - where: { gastos: { gt: prisma.departamento.fields.presupuesto } }
       - Prisma lo traduce a SQL como "gastos" > "presupuesto" y admite comparadores como equals, gt, gte, lt, lte, etc.
       - Sirve para comparar dos columnas de la misma fila sin SQL crudo; no para hacer operaciones aritméticas ni para usarlo en select como columna calculada.
       - Disponibilidad: llegó como preview en Prisma 4.3.0 (con el flag previewFeatures = ["fieldReference"]) y se promocionó a GA/estable en Prisma 5.0.0, por lo que ya no requiere flag. Este proyecto usa Prisma 6.19.3, así que está disponible directamente.
   - **Prompt adicional 2:**
     > ¿Qué alternativa habría si no se usara fields (por ejemplo filtrar en JS) y por qué es mejor usar fields en Prisma?
     - *Resumen de la respuesta / aprendizaje:*
       - Sin fields habría que traer todos los departamentos y clasificarlos en JavaScript:
       - const departamentos = await prisma.departamento.findMany();
       - const superiores = departamentos.filter(d => d.gastos > d.presupuesto);
       - const inferiores = departamentos.filter(d => d.gastos < d.presupuesto);
       - const iguales = departamentos.filter(d => d.gastos === d.presupuesto);
       - La alternativa sería SQL crudo con WHERE gastos > presupuesto, pero la actividad no lo permite.
       - Ventaja de fields: la comparación entre columnas se ejecuta en PostgreSQL (WHERE gastos > presupuesto), cada consulta devuelve solo las filas que cumplen su condición y se aprovechan mejor los recursos de la base.
       - Evita transferir todos los registros a la aplicación, reduce memoria y procesamiento en JS y escala mejor con tablas grandes; además es declarativo, tipado y coherente con el resto de filtros de Prisma.
       - Matiz: con muy pocos datos, traer todo una sola vez y particionar en JS haría menos viajes a la base (uno frente a tres), pero no es la práctica recomendable para datos grandes. fields es la forma nativa y correcta de comparar dos columnas de la misma tabla en Prisma.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-18.png)
7. **Justificación técnica personal**
   - Realiza tres consultas `findMany` comparando la columna `gastos` contra `prisma.departamento.fields.presupuesto` usando `gt`, `lt` y `equals`. Es mucho mejor que filtrar en JavaScript porque delega la comparación `WHERE gastos > presupuesto` directamente a PostgreSQL. Aprendí a comparar columnas de un mismo registro usando `fields`.

---

### Ejercicio 20: Obtén los empleados sin segundo apellido y, en otra consulta, los que sí lo tienen

1. **Pregunta**
   - **Número:** 20
   - **Enunciado:** Obtén los empleados sin segundo apellido y, en otra consulta, los que sí lo tienen.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 20: "Obtén los empleados sin segundo apellido y, en otra consulta, los que sí lo tienen". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const sinApellido = await prisma.empleado.findMany({
       where: { apellido2: null },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });

   const conApellido = await prisma.empleado.findMany({
       where: { apellido2: { not: null } },
       orderBy: { id: 'asc' }, // opcional
   });

   const porSegundoApellido: {
     sinApellido: Empleado[];
     conApellido: Empleado[];
   } = { sinApellido, conApellido };

   return porSegundoApellido;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo se expresa IS NULL e IS NOT NULL en Prisma (apellido2: null vs apellido2: { not: null })?
     - *Resumen de la respuesta / aprendizaje:*
       - where: { apellido2: null } es la forma abreviada de { apellido2: { equals: null } } y Prisma la traduce a apellido2 IS NULL.
       - where: { apellido2: { not: null } } se traduce a apellido2 IS NOT NULL.
       - Ambas solo tienen sentido con campos opcionales (String?, Int?, etc.).
       - Cuidado con undefined: where: { apellido2: undefined } no significa IS NULL; Prisma lo interpreta como filtro omitido (sin condición sobre ese campo).
       - Por tanto, para separar los grupos del ejercicio: { apellido2: null } para los que no tienen segundo apellido y { apellido2: { not: null } } para los que sí.
   - **Prompt adicional 2:**
     > ¿Por qué en Prisma no se puede poner apellido2: { equals: null } en todos los casos igual que { not: null }, o sí funciona?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí funciona: en un campo escalar opcional como apellido2 String?, apellido2: { equals: null } es válido y equivale a apellido2: null; ambos generan apellido2 IS NULL.
       - El tipo generado StringNullableFilter acepta equals?: string | StringFieldRefInput | null precisamente porque el campo es nullable.
       - apellido2: { not: null } es la forma equivalente para IS NOT NULL.
       - No sirve para todos los campos: si el campo es obligatorio (String, como nombre), null no está permitido en TypeScript ni en tiempo de ejecución porque la columna no puede ser NULL.
       - Tampoco aplica igual a relaciones opcionales ni a campos JSON: las relaciones usan is/isNot (por ejemplo departamento: { is: null }), y JSON distingue Prisma.JsonNull, Prisma.DbNull y Prisma.AnyNull.
       - Por claridad se suele preferir la forma abreviada apellido2: null; { equals: null } es perfectamente válida, solo más explícita.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-19.png)
7. **Justificación técnica personal**
   - Usa `where: { apellido2: null }` para los 2 empleados sin segundo apellido (Mario y Sara) y `where: { apellido2: { not: null } }` para los 11 que sí tienen, equivalentes a `IS NULL` e `IS NOT NULL` en SQL. Aprendí la sintaxis específica de Prisma para comprobar valores nulos en campos opcionales.

---

### Ejercicio 21: Busca empleados con segundo apellido López

1. **Pregunta**
   - **Número:** 21
   - **Enunciado:** Busca empleados con segundo apellido López.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 21: "Busca empleados con segundo apellido López". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: { apellido2: 'López' },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿La búsqueda where: { apellido2: 'López' } en PostgreSQL es sensible a mayúsculas y tildes? ¿Cómo se haría insensible a mayúsculas con mode: 'insensitive'?
     - *Resumen de la respuesta / aprendizaje:*
       - Por defecto en PostgreSQL, where: { apellido2: 'López' } es sensible a mayúsculas/minúsculas y a tildes: 'López' coincide, pero 'lópez', 'LÓPEZ' o 'Lopez' no.
       - Para hacerlo insensible a mayúsculas/minúsculas se usa mode: 'insensitive' dentro del filtro:
       - where: {
       - apellido2: {
       - equals: 'López',
       - mode: 'insensitive',
       - },
       - }
       - Conceptualmente Prisma lo traduce a una comparación tipo LOWER(apellido2) = LOWER('López') o ILIKE, según el caso.
       - Con mode: 'insensitive', 'López', 'lópez' y 'LÓPEZ' coincidirían, pero la tilde sigue siendo significativa: 'Lopez' sin tilde no coincidiría (salvo una colación especial configurada en la base).
       - Para ignorar tildes no existe una opción nativa equivalente en Prisma; requeriría la extensión unaccent de PostgreSQL con SQL crudo, columnas normalizadas o normalización en la aplicación.
       - mode: 'insensitive' solo afecta al filtro; los datos devueltos conservan su escritura original ('López').
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay entre poner apellido2: 'López' y apellido2: { equals: 'López' }?
     - *Resumen de la respuesta / aprendizaje:*
       - No hay diferencia funcional: apellido2: 'López' es la forma abreviada de apellido2: { equals: 'López' }.
       - Ambas generan la misma condición SQL, apellido2 = 'López', y devuelven el mismo resultado.
       - La forma con objeto es necesaria para añadir opciones al filtro, como mode: 'insensitive', not, rangos, etc. (apellido2: { equals: 'López', mode: 'insensitive' }).
       - La forma abreviada es más concisa y legible cuando solo se necesita igualdad exacta.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-20.png)
7. **Justificación técnica personal**
   - Filtra con `where: { apellido2: 'López' }` (forma abreviada de `equals`), equivalente a `WHERE apellido2 = 'López'`. Es la forma más concisa cuando se busca una coincidencia exacta (devuelve a David Vega López). Aprendí también que si se necesitara ignorar mayúsculas se añadiría `mode: 'insensitive'`.

---

### Ejercicio 22: Busca empleados con segundo apellido Díaz o Moreno

1. **Pregunta**
   - **Número:** 22
   - **Enunciado:** Busca empleados con segundo apellido Díaz o Moreno.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 22: "Busca empleados con segundo apellido Díaz o Moreno". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: {
         apellido2: { in: ['Díaz', 'Moreno'] },
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué es más limpio usar in: ['Díaz', 'Moreno'] que usar OR: [{ apellido2: 'Díaz' }, { apellido2: 'Moreno' }]?
     - *Resumen de la respuesta / aprendizaje:*
       - apellido2: { in: ['Díaz', 'Moreno'] } es más conciso y declarativo: expresa directamente «el apellido pertenece a este conjunto de valores».
       - Evita repetir el nombre del campo y la estructura OR; Prisma lo traduce a apellido2 IN ('Díaz', 'Moreno'), equivalente a las dos igualdades unidas por OR.
       - Es más fácil de construir dinámicamente: basta pasar un array de valores (valores), sin generar objetos OR uno a uno; un array vacío no coincide con ningún registro.
       - OR explícito es más útil cuando las condiciones afectan a campos distintos, combinan operadores diferentes (rangos, contains, not, relaciones, etc.) o lógica más compleja. Para varios valores del mismo campo, in es la forma idiomatic​ática y legible.
       - En PostgreSQL ambos suelen producir resultados y planes equivalentes; la ventaja de in es principalmente claridad y mantenimiento.
   - **Prompt adicional 2:**
     > ¿Cómo traduce Prisma el operador in a PostgreSQL y qué pasa si el array está vacío?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma traduce apellido2: { in: ['Díaz', 'Moreno'] } a SQL parametrizado del estilo:
       - WHERE "apellido2" IN ($1, $2)  -- ['Díaz', 'Moreno']
       - Los valores viajan como parámetros, no concatenados en el texto SQL.
       - Si el array está vacío (in: []), PostgreSQL no admite IN (); Prisma lo resuelve con una condición siempre falsa (o evita la consulta) y devuelve [] sin error, es decir, ningún registro coincide.
       - Por contraste, notIn: [] no excluye nada y devuelve todos los registros.
       - in no sirve para buscar NULL: NULL IN (...) no es verdadero; para incluir nulos habría que usar OR con { apellido2: null }.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-21.png)
7. **Justificación técnica personal**
   - Usa `where: { apellido2: { in: ['Díaz', 'Moreno'] } }`, equivalente a `WHERE apellido2 IN ('Díaz', 'Moreno')`. Es más legible y escalable que encadenar condiciones `OR` sobre el mismo campo. Aprendí a usar el operador `in` para múltiples valores exactos.

---

### Ejercicio 23: Muestra el nombre, apellidos y NIF de los empleados del departamento 3

1. **Pregunta**
   - **Número:** 23
   - **Enunciado:** Muestra el nombre, apellidos y NIF de los empleados del departamento 3.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 23: "Muestra el nombre, apellidos y NIF de los empleados del departamento 3". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: { idDepartamento: 3 },
       select: {
         nombre: true,
         apellido1: true,
         apellido2: true,
         nif: true,
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué filtramos por idDepartamento (en camelCase) si en la tabla SQL la columna se llama id_departamento?
     - *Resumen de la respuesta / aprendizaje:*
       - En schema.prisma, el campo se declara como idDepartamento Int? @map("id_departamento"): el atributo @map indica que en PostgreSQL la columna real se llama id_departamento.
       - Prisma Client siempre usa el nombre del campo del modelo Prisma (idDepartamento, camelCase); no el nombre físico de la columna. Escribir id_departamento en where daría un error porque no existe ese campo en el modelo.
       - Prisma traduce automáticamente where: { idDepartamento: 3 } a SQL usando la columna mapeada: WHERE "id_departamento" = 3.
       - Lo mismo ocurre con @@map("empleado") y @@map("departamento"): la tabla física puede llamarse distinta al modelo Prisma.
       - Esta separación permite que la API de Prisma use nombres cómodos en camelCase y tipos generados, mientras la base mantiene sus nombres en snake_case sin que el código de la aplicación tenga que conocerlos.
   - **Prompt adicional 2:**
     > ¿Qué diferencia habría entre filtrar por idDepartamento: 3 directamente frente a filtrar por departamento: { id: 3 }? ¿Cuál genera una consulta más sencilla?
     - *Resumen de la respuesta / aprendizaje:*
       - where: { idDepartamento: 3 } filtra directamente por la clave foránea escalar: Prisma genera una condición simple como WHERE "id_departamento" = 3, sin unir ni consultar la tabla departamento.
       - where: { departamento: { id: 3 } } es un filtro de relación: Prisma debe resolver la relación mediante un JOIN o un subconsulta EXISTS hacia departamento para comprobar que el departamento relacionado tiene id = 3.
       - Con integridad referencial y id único, ambos devuelven los mismos empleados del departamento 3, pero la consulta directa por idDepartamento es más sencilla y eficiente al evitar trabajo extra sobre la otra tabla.
       - El filtro por relación es útil cuando se necesita filtrar por un campo del departamento que no está en Empleado (por ejemplo departamento: { nombre: 'Sistemas' }) o comprobar la existencia/características de la relación; para el id ya disponible en la clave foránea, no aporta ventaja.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-22.png)
7. **Justificación técnica personal**
   - Combina `where: { idDepartamento: 3 }` con `select: { nombre: true, apellido1: true, apellido2: true, nif: true }`, equivalente a `SELECT nombre, apellido1, apellido2, nif FROM empleado WHERE id_departamento = 3`. Filtrar por la FK directa evita un `JOIN` innecesario con la tabla `departamento`. Aprendí cómo `@map("id_departamento")` separa el nombre de la columna SQL del campo en Prisma.

---

### Ejercicio 24: Repite la consulta anterior para los departamentos 2, 4 y 5

1. **Pregunta**
   - **Número:** 24
   - **Enunciado:** Repite la consulta anterior para los departamentos 2, 4 y 5.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 24: "Repite la consulta anterior para los departamentos 2, 4 y 5". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: {
         idDepartamento: { in: [2, 4, 5] },
       },
       select: {
         nombre: true,
         apellido1: true,
         apellido2: true,
         nif: true,
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo funciona idDepartamento: { in: [2, 4, 5] } con un campo nullable (Int?) en Prisma y SQL?
     - *Resumen de la respuesta / aprendizaje:*
       - idDepartamento: { in: [2, 4, 5] } funciona igual sobre un campo nullable (Int?): Prisma genera WHERE id_departamento IN ($1, $2, $3) con valores parametrizados.
       - Devuelve solo las filas cuyo idDepartamento es 2, 4 o 5; las filas con idDepartamento: null quedan excluidas.
       - El motivo es la lógica ternaria de SQL: NULL IN (2, 4, 5) produce UNKNOWN, no TRUE, y WHERE solo conserva las filas con resultado verdadero.
       - Aunque el campo sea nullable, la lista de in contiene números no nulos; incluir null en la lista no haría que coincidieran los nulos (en PostgreSQL, IN (... NULL) tampoco los selecciona).
       - Para incluir también los empleados sin departamento habría que combinar explícitamente:
       - where: {
       - OR: [
       - { idDepartamento: { in: [2, 4, 5] } },
       - { idDepartamento: null },
       - ],
       - }
       - Con in: [] no coincide ninguna fila (y como antes, los null tampoco entran).
   - **Prompt adicional 2:**
     > Si quisiéramos además ordenar los resultados por departamento o por apellido, ¿cómo se combinaría orderBy con select y where?
     - *Resumen de la respuesta / aprendizaje:*
       - where, select y orderBy son propiedades hermanas del mismo objeto de findMany; se combinan sin conflicto:
       - return prisma.empleado.findMany({
       - where: { idDepartamento: { in: [2, 4, 5] } },
       - select: { nombre: true, apellido1: true, apellido2: true, nif: true },
       - orderBy: [
       - { idDepartamento: 'asc' },
       - { apellido1: 'asc' },
       - { apellido2: 'asc' },
       - { nombre: 'asc' },
       - ],
       - });
       - where filtra las filas, orderBy define el orden (el array indica prioridad y desempates) y select decide qué columnas se devuelven.
       - Se puede ordenar por campos que no están en select (como idDepartamento o id) sin que aparezcan en el resultado; si se quiere mostrarlos, hay que añadirlos al select.
       - idDepartamento es nullable (Int?): en ascendente PostgreSQL pone los null al final por defecto; si se quiere asegurar, puede usarse { idDepartamento: { sort: 'asc', nulls: 'last' } } (o 'first'). Para apellido2 aplica lo mismo.
       - Para ordenar por nombre del departamento en vez de su ID se usaría un filtro/orden por relación, por ejemplo orderBy: { departamento: { nombre: 'asc' } }, aunque implica trabajo extra sobre la tabla relacionada; ordenar por idDepartamento es más directo.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-23.png)
7. **Justificación técnica personal**
   - Adapta la consulta anterior cambiando el filtro a `where: { idDepartamento: { in: [2, 4, 5] } }` y manteniendo el mismo `select`, equivalente a `WHERE id_departamento IN (2, 4, 5)`. Permite obtener todos los empleados de varios departamentos en una sola consulta sin joins. Aprendí a combinar `select` y filtros `in` sobre claves foráneas opcionales.

## Bloque B · Empleados con departamento (Ejercicios 25–34)

### Ejercicio 25: Obtén los empleados asignados a un departamento e incluye los datos de este

1. **Pregunta**
   - **Número:** 25
   - **Enunciado:** Obtén los empleados asignados a un departamento e incluye los datos de este.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 25: "Obtén los empleados asignados a un departamento e incluye los datos de este". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: { idDepartamento: { not: null } },
       include: { departamento: true },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué es necesario filtrar con idDepartamento: { not: null } (o departamento: { isNot: null }) cuando usamos include: { departamento: true } si queremos el equivalente a un INNER JOIN?
     - *Resumen de la respuesta / aprendizaje:*
       - include: { departamento: true } solo pide cargar la relación; no filtra los empleados. Los que tienen idDepartamento: null se devuelven igualmente con departamento: null (comportamiento tipo LEFT JOIN).
       - Para obtener solo empleados con departamento, equivalente a un INNER JOIN, hay que añadir un filtro que exija que la relación exista.
       - Dos formas equivalentes:
       - where: { idDepartamento: { not: null } }: comprueba directamente la clave foránea (id_departamento IS NOT NULL), más simple y sin trabajo extra sobre la tabla relacionada.
       - where: { departamento: { isNot: null } }: comprueba la relación; expresa mejor la intención sobre la relación, pero puede implicar una comprobación adicional.
       - Con ese filtro, todos los resultados tienen departamento no nulo en tiempo de ejecución, aunque el tipo generado por Prisma lo siga mostrando como Departamento | null porque la columna es opcional en el esquema.
   - **Prompt adicional 2:**
     > ¿Cuántas consultas SQL reales lanza Prisma al usar include: { departamento: true } frente a usar relationLoadStrategy: 'join' (si aplica), y qué estructura tiene cada objeto devuelto?
     - *Resumen de la respuesta / aprendizaje:*
       - Estrategia por defecto (query) con include: { departamento: true }:
       - Lanza 2 consultas SQL: una sobre empleado (con WHERE id_departamento IS NOT NULL) y otra sobre departamento con los IDs relacionados (WHERE id IN (...)).
       - Prisma ensambla después los resultados en memoria. En este ejercicio la segunda consulta trae los departamentos 1 a 5.
       - Cada elemento devuelto tiene la forma anidada:
       - {
       - id, nif, nombre, apellido1, apellido2, idDepartamento,
       - departamento: { id, nombre, presupuesto, gastos } // no null por el filtro
       - }
       - No se exponen columnas planas del join ni datos duplicados de la consulta relacionada; Prisma los agrupa en la propiedad departamento.
       - Con relationLoadStrategy: 'join' (si la característica está disponible; en Prisma 6 requiere la preview relationJoins en el generator, y este proyecto no la tiene activada):
       - Lanza 1 sola consulta SQL con LEFT JOIN entre empleado y departamento (el filtro id_departamento IS NOT NULL la hace equivalente a un INNER JOIN).
       - El motor de Prisma aplana/agrupa las columnas del join y devuelve la misma estructura anidada por empleado, no una fila plana con sufijos.
       - Para relaciones uno-a-uno como esta suele ser más eficiente (menos viajes); en relaciones uno-a-muchos puede duplicar filas en SQL y requerir deduplicación.
       - En ambos casos el objeto final es idéntico: Empleado completo + departamento anidado; cambia el número de consultas y cómo se obtiene.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-24.png)
7. **Justificación técnica personal**
   - Filtra los empleados con `idDepartamento: { not: null }` (o `departamento: { isNot: null }`) e incluye la relación con `include: { departamento: true }`, excluyendo a los 2 empleados sin departamento y devolviendo los 11 asignados junto a su objeto `departamento`. Sin el filtro `where`, `include` devolvería a todos con `departamento: null` (como un `LEFT JOIN`). Aprendí a simular un `INNER JOIN` combinando `where` + `include`.

---

### Ejercicio 26: Repite la consulta ordenando por nombre de departamento y después por apellidos y nombre del empleado

1. **Pregunta**
   - **Número:** 26
   - **Enunciado:** Repite la consulta ordenando por nombre de departamento y después por apellidos y nombre del empleado.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 26: "Repite la consulta ordenando por nombre de departamento y después por apellidos y nombre del empleado". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: { idDepartamento: { not: null } },
       include: { departamento: true },
       orderBy: [
         { departamento: { nombre: 'asc' } },
         { apellido1: 'asc' },
         { apellido2: 'asc' },
         { nombre: 'asc' },
       ],
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo permite Prisma ordenar por un campo de una relación padre ({ departamento: { nombre: 'asc' } }) dentro de orderBy?
     - *Resumen de la respuesta / aprendizaje:*
       - En Empleado, departamento es un campo de relación. El tipo de orderBy de Prisma permite anidar el tipo de ordenación del modelo relacionado (DepartamentoOrderByWithRelationInput), por eso es válido:
       - orderBy: [
       - { departamento: { nombre: 'asc' } },
       - { apellido1: 'asc' },
       - ...
       - ]
       - Prisma resuelve esa referencia en el motor de consultas generando el JOIN o subconsulta necesaria contra departamento y aplicando en SQL ORDER BY departamento.nombre ASC.
       - Se puede anidar más de un nivel si la relación encadena a otro modelo, y combinar en un array con criterios escalares de Empleado para desempatar; el primer elemento del array es el criterio principal.
       - El objeto anidado acepta los mismos modificadores de ordenación del campo relacionado (asc/desc, y nulls si el campo relacionado es opcional).
       - Como implica consultar la tabla relacionada, es más costoso que ordenar por una columna propia; puede beneficiarse de un índice sobre el campo relacionado (departamento.nombre). En este ejercicio el filtro idDepartamento: { not: null } garantiza que la relación exista y no aparezcan departamentos nulos.
   - **Prompt adicional 2:**
     > ¿En qué orden quedan los empleados sin segundo apellido (como Sara Ruiz o Mario León) al empatar en apellido1 dentro del mismo departamento?
     - *Resumen de la respuesta / aprendizaje:*
       - En orderBy: { apellido2: 'asc' }, PostgreSQL aplica por defecto NULLS LAST: dentro del mismo departamento y mismo apellido1, los empleados con apellido2: null quedan después de los que sí tienen segundo apellido.
       - Si ambos tienen apellido2: null, se pasa al siguiente criterio (nombre ascendente). Si uno tiene 'Díaz' y otro null, primero va 'Díaz' y después el null.
       - En los datos del seed no hay dos empleados del mismo departamento que compartan apellido1 con uno de ellos sin apellido2 (Sara Ruiz es la única Ruiz en Sistemas; Mario León es el único en Contabilidad), así que este desempate no se aprecia directamente, pero la regla es la indicada.
       - Se puede controlar explícitamente con la forma extendida: { apellido2: { sort: 'asc', nulls: 'first' } } para que los nulos vayan primero (o 'last' para asegurarlos al final).
       - En descendente, PostgreSQL usa por defecto NULLS FIRST, invirtiendo también la posición de los nulos.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-25.png)
7. **Justificación técnica personal**
   - Mantiene el filtro de empleados con departamento y `include: { departamento: true }`, añadiendo un `orderBy` compuesto que empieza por `{ departamento: { nombre: 'asc' } }` seguido de `apellido1`, `apellido2` y `nombre` en ascendente. Así la ordenación completa se resuelve en PostgreSQL. Aprendí a ordenar registros por campos de una tabla relacionada.

---

### Ejercicio 27: Lista id y nombre de los departamentos que tienen al menos un empleado

1. **Pregunta**
   - **Número:** 27
   - **Enunciado:** Lista id y nombre de los departamentos que tienen al menos un empleado.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 27: "Lista id y nombre de los departamentos que tienen al menos un empleado". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         empleados: { some: {} },
       },
       select: { id: true, nombre: true },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué se utiliza empleados: { some: {} } en lugar de every en el modelo Departamento, y por qué no repite departamentos aunque tengan varios empleados?
     - *Resumen de la respuesta / aprendizaje:*
       - empleados: { some: {} } significa «existe al menos un empleado relacionado que cumple la condición»; como el filtro está vacío, basta con que exista cualquier empleado. Es exactamente la condición «tiene al menos un empleado».
       - No se usa every porque every: {} sería verdadero incluso para departamentos con cero empleados (cuantificador universal sobre un conjunto vacío); incluiría también Proyectos y Publicidad. none: {} haría lo contrario: seleccionaría solo los departamentos sin empleados.
       - some no repite departamentos porque la consulta parte de Departamento y el filtro se implementa como una comprobación de existencia (EXISTS/subconsulta correlacionada o semi-join): PostgreSQL comprueba si hay al menos una fila relacionada, pero devuelve la fila de departamento una sola vez.
       - Si se hiciera un JOIN manual con empleado sin DISTINCT/GROUP BY, sí aparecería un departamento repetido por cada empleado; Prisma evita ese problema con el filtro de relación some.
   - **Prompt adicional 2:**
     > ¿Cuál es el equivalente SQL de empleados: { some: {} } (EXISTS vs INNER JOIN con DISTINCT)?
     - *Resumen de la respuesta / aprendizaje:*
       - empleados: { some: {} } equivale conceptualmente a un EXISTS correlacionado:
       - WHERE EXISTS (
       - SELECT 1
       - FROM empleado e
       - WHERE e.id_departamento = d.id
       - )
       - También puede expresarse como d.id IN (SELECT id_departamento FROM empleado).
       - Equivale igualmente a un INNER JOIN con DISTINCT:
       - SELECT DISTINCT d.id, d.nombre
       - FROM departamento d
       - JOIN empleado e ON e.id_departamento = d.id;
       - El DISTINCT (o un GROUP BY d.id) es imprescindible para no repetir departamentos con varios empleados.
       - EXISTS es la forma natural de some: comprueba la existencia de al menos una fila relacionada, no multiplica resultados y suele detenerse en la primera coincidencia; PostgreSQL puede optimizarlo como semi-join.
       - Un INNER JOIN sin DISTINCT devolvería un departamento por cada empleado; con DISTINCT el resultado coincide, pero añade trabajo de deduplicación/ordenación.
       - Si some lleva condición, por ejemplo some: { apellido2: null }, esa condición se coloca dentro del EXISTS o del ON del join. Los empleados con id_departamento nulo no satisfacen la correlación.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-26.png)
7. **Justificación técnica personal**
   - Consulta `prisma.departamento.findMany` con `select: { id: true, nombre: true }` y `where: { empleados: { some: {} } }`, devolviendo los 5 departamentos con personal y omitiendo Proyectos y Publicidad. Usar `some: {}` equivale a un `EXISTS` en SQL y evita filas duplicadas sin necesidad de `distinct`. Aprendí a filtrar relaciones 1:N por existencia con `some`.

---

### Ejercicio 28: Para esos mismos departamentos, calcula su saldo disponible

1. **Pregunta**
   - **Número:** 28
   - **Enunciado:** Para esos mismos departamentos, calcula su saldo disponible.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 28: "Para esos mismos departamentos, calcula su saldo disponible". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       where: { empleados: { some: {} } },
       select: {
         id: true,
         nombre: true,
         presupuesto: true,
         gastos: true,
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });

   const saldos: { id: number; nombre: string; saldo: number }[] =
   departamentos.map(({ id, nombre, presupuesto, gastos }) => ({
         id,
         nombre,
         saldo: presupuesto - gastos,
   }));

   return saldos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué aquí combinamos el filtro relacional empleados: { some: {} } en Prisma con el cálculo presupuesto - gastos en TypeScript?
     - *Resumen de la respuesta / aprendizaje:*
       - Cada parte se hace donde Prisma puede hacerlo mejor:
       - En PostgreSQL, mediante empleados: { some: {} }, se filtra qué departamentos tienen al menos un empleado; se traducen solo las filas necesarias (5 en vez de 7) y se evita cargar datos innecesarios.
       - En TypeScript, con .map(), se calcula saldo: presupuesto - gastos, porque Prisma Client no permite operaciones aritméticas entre columnas en select sin SQL crudo.
       - Así se combina un filtro relacional declarativo y eficiente en la base con una transformación sencilla y tipada en la aplicación.
       - Además se seleccionan solo id, nombre, presupuesto y gastos, manteniendo el resultado exacto { id, nombre, saldo }[] y evitando traer todos los campos o filtrar en JS.
       - La alternativa sería SQL crudo con WHERE EXISTS (...)  y presupuesto - gastos AS saldo, pero la actividad lo prohíbe.
   - **Prompt adicional 2:**
     > ¿Qué pasaría si filtráramos por empleados: { every: { id: { gt: 0 } } } en lugar de some: {}? ¿Incluiría por error a los departamentos vacíos?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí, empleados: { every: { id: { gt: 0 } } } incluiría por error a los departamentos vacíos.
       - every es una cuantificación universal: exige que todos los empleados relacionados cumplan la condición. Si un departamento no tiene empleados, la condición se cumple vacuamente (no existe ningún empleado que la incumpla).
       - En SQL se expresaría como NOT EXISTS (SELECT 1 FROM empleado e WHERE e.id_departamento = d.id AND NOT (e.id > 0)); sin empleados, el NOT EXISTS es verdadero.
       - Con los datos del seed, como todos los empleados tienen id > 0, every devolvería los 7 departamentos, incluidos Proyectos y Publicidad sin personal.
       - Para «tiene empleados y todos cumplen algo» habría que combinar some: {} (o comprobar que existe) con every: { ... }, o filtrar por _count. Para «al menos uno existe», some: {} es el operador correcto.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-27.png)
7. **Justificación técnica personal**
   - Reutiliza `where: { empleados: { some: {} } }` seleccionando `id`, `nombre`, `presupuesto` y `gastos`, y calcula `saldo: presupuesto - gastos` con `.map()` en TypeScript. Así solo se traen los 5 departamentos con empleados (excluyendo Proyectos y Publicidad) y se calcula el saldo sin SQL crudo. Aprendí a combinar filtros de relación con proyecciones calculadas en TS.

---

### Ejercicio 29: Encuentra el nombre del departamento de la empleada con NIF 00000006F

1. **Pregunta**
   - **Número:** 29
   - **Enunciado:** Encuentra el nombre del departamento de la empleada con NIF 00000006F.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 29: "Encuentra el nombre del departamento de la empleada con NIF 00000006F". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleada = await prisma.empleado.findUnique({
       where: { nif: '00000006F' },
       select: {
         departamento: {
           select: { nombre: true },
         },
       },
   });

   const departamento: Pick<Departamento, 'nombre'> | null =
   empleada?.departamento ?? null;

   return departamento;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre resolver esto partiendo de prisma.empleado.findUnique({ where: { nif: '00000006F' } }) frente a partir de prisma.departamento.findFirst({ where: { empleados: { some: { nif: '00000006F' } } } })?
     - *Resumen de la respuesta / aprendizaje:*
       - Partiendo de empleado.findUnique:
       - Busca directamente al empleado por nif, que tiene índice único (@unique), y luego obtiene el departamento relacionado mediante select anidado.
       - Es la ruta más natural y eficiente porque el NIF identifica un único empleado; si no existe o no tiene departamento, el resultado se maneja como null.
       - SQL conceptual: buscar en empleado por nif y unir/consultar departamento por la clave foránea.
       - Partiendo de departamento.findFirst con empleados: { some: { nif: '00000006F' } }:
       - Recorre/filtra departamentos comprobando si alguno de sus empleados tiene ese NIF; usa findFirst porque Prisma no sabe que el filtro relacional devolverá como máximo un departamento (aunque nif sea único).
       - SQL conceptual: SELECT d.nombre FROM departamento d WHERE EXISTS (SELECT 1 FROM empleado e WHERE e.id_departamento = d.id AND e.nif = '...').
       - Es semánticamente equivalente con integridad referencial, pero implica un filtro relacional/EXISTS o JOIN sobre departamentos y es menos directo.
       - Conclusión: findUnique desde Empleado por nif es más claro, apropiado y predecible para esta consulta; findFirst desde Departamento es una alternativa válida pero menos directa y potencialmente menos eficiente. Ambas devuelven { nombre: 'Desarrollo' } con los datos de prueba.
   - **Prompt adicional 2:**
     > ¿Por qué findUnique acepta where: { nif: '00000006F' } y qué pasa si la empleada no tuviera departamento asignado?
     - *Resumen de la respuesta / aprendizaje:*
       - findUnique acepta where: { nif: '00000006F' } porque en el esquema nif está marcado como campo único (nif String @unique); Prisma permite usar cualquier campo @id o @unique en where de findUnique y genera una búsqueda por índice único.
       - Si la empleada existe pero no tiene departamento asignado (idDepartamento: null), la consulta devuelve el empleado con departamento: null; al hacer empleada?.departamento ?? null, el resultado final es null.
       - Si el NIF no existe, findUnique devuelve null; el optional chaining evita el error y también se retorna null.
       - Por tanto, en ambos casos problemáticos el resultado es null sin lanzar excepción. Solo findUniqueOrThrow lanzaría un error si no encontrara el registro.
       - En los datos de prueba, Elena (00000006F) sí tiene departamento Desarrollo, por lo que devuelve { nombre: 'Desarrollo' }.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-28.png)
7. **Justificación técnica personal**
   - Aprovecha que `nif` es `@unique` para usar `findUnique` (o `findFirst` sobre `departamento` con `some`), seleccionando únicamente `departamento: { select: { nombre: true } }`. Con `select` anidado se evita traer columnas innecesarias ni de `Empleado` ni de `Departamento`. Aprendí a navegar una relación N:1 usando `findUnique` sobre un campo único.

---

### Ejercicio 30: Localiza el departamento de Pablo Ruiz Díaz utilizando su nombre y apellidos

1. **Pregunta**
   - **Número:** 30
   - **Enunciado:** Localiza el departamento de Pablo Ruiz Díaz utilizando su nombre y apellidos.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 30: "Localiza el departamento de Pablo Ruiz Díaz utilizando su nombre y apellidos". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleado = await prisma.empleado.findFirst({
       where: {
         nombre: 'Pablo',
         apellido1: 'Ruiz',
         apellido2: 'Díaz',
       },
       select: { departamento: true },
   });

   const departamento: Departamento | null = empleado?.departamento ?? null;

   return departamento;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué aquí no se puede usar findUnique con nombre, apellido1 y apellido2 y hay que usar findFirst o findMany?
     - *Resumen de la respuesta / aprendizaje:*
       - findUnique solo admite campos o combinaciones de campos declarados como únicos en el esquema: @id, @unique o @@unique([...]).
       - En Empleado, nombre, apellido1 y apellido2 son campos normales y no existe @@unique([nombre, apellido1, apellido2]); por eso Prisma no permite findUnique({ where: { nombre, apellido1, apellido2 } }), y la base de datos tampoco garantiza que haya un único resultado.
       - Aunque los datos actuales no tengan homónimos, el esquema permite duplicados; findUnique no es válido ni a nivel de tipos ni de base de datos.
       - Se usa findFirst para obtener la primera coincidencia (o null si no hay), o findMany si se quieren todos los empleados que coincidan.
       - Si realmente se necesitara usar findUnique, habría que añadir una restricción @@unique([nombre, apellido1, apellido2]) al esquema y migrar; además, conviene un orderBy con findFirst si hay posibles duplicados para que el resultado sea determinista.
   - **Prompt adicional 2:**
     > ¿Qué ventaja tiene consultar directamente sobre prisma.departamento con empleados: { some: { nombre: 'Pablo', apellido1: 'Ruiz', apellido2: 'Díaz' } } frente a consultar sobre prisma.empleado?
     - *Resumen de la respuesta / aprendizaje:*
       - Consultar prisma.departamento.findFirst({ where: { empleados: { some: { nombre: 'Pablo', apellido1: 'Ruiz', apellido2: 'Díaz' } } } }) devuelve directamente un Departamento (o null), que es exactamente lo que pide el ejercicio; no hay que seleccionar al empleado ni extraer empleado.departamento.
       - some expresa «departamento que tenga al menos un empleado con esos datos»; si varios empleados coinciden dentro del mismo departamento, el departamento se devuelve una sola vez, sin duplicados.
       - El resultado se obtiene en un solo paso y con la forma final esperada; además permite combinar el filtro relacional con campos propios del departamento (por ejemplo, presupuesto) si hiciera falta.
       - En SQL ambos enfoques terminan haciendo una comprobación EXISTS/JOIN entre empleado y departamento, así que el rendimiento suele ser equivalente; si se filtra por un campo único como nif, partir de empleado.findUnique es más directo, pero aquí el filtro son nombre y apellidos no únicos.
       - Al no ser únicos esos campos, hay que usar findFirst (o findMany) y conviene un orderBy determinista por id si pudiera haber homónimos; si el empleado existe pero no tiene departamento, esta consulta devuelve null, igual que la versión desde Empleado.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-29.png)
7. **Justificación técnica personal**
   - Al no ser únicos `nombre`, `apellido1` y `apellido2`, usa `findFirst` / `findMany` (bien sobre `departamento` con `empleados: { some: { ... } }` o sobre `empleado` con `select`/`include` de `departamento`). Devuelve Recursos Humanos (id 3). Aprendí la diferencia entre `findUnique` (requiere índice único) y `findFirst`/`findMany`.

---

### Ejercicio 31: Muestra los empleados de I+D ordenados por apellidos y nombre

1. **Pregunta**
   - **Número:** 31
   - **Enunciado:** Muestra los empleados de I+D ordenados por apellidos y nombre.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 31: "Muestra los empleados de I+D ordenados por apellidos y nombre". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: {
         departamento: {
           is: { nombre: 'I+D' },
         },
       },
       orderBy: [
         { apellido1: 'asc' },
         { apellido2: 'asc' },
         { nombre: 'asc' },
       ],
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre filtrar desde prisma.empleado con where: { departamento: { nombre: 'I+D' } } frente a partir de prisma.departamento con include: { empleados: { orderBy: ... } }?
     - *Resumen de la respuesta / aprendizaje:*
       - Desde prisma.empleado con where: { departamento: { nombre: 'I+D' } } y orderBy:
       - Devuelve directamente Empleado[] ordenado por apellidos y nombre, que es justo la estructura que pide el ejercicio 31.
       - Genera una consulta sobre empleado con JOIN/EXISTS a departamento filtrando d.nombre = 'I+D' y ORDER BY sobre los campos del empleado.
       - Si no hay ningún departamento I+D, devuelve []; es simple y no trae datos del departamento.
       - Desde prisma.departamento con where: { nombre: 'I+D' } e include: { empleados: { orderBy: ... } }:
       - Devuelve un objeto (o array) Departamento con los campos del departamento y una propiedad anidada empleados ya ordenada; habría que extraer empleados (departamento?.empleados ?? []) para obtener el Empleado[] pedido.
       - Como nombre no es único, habría que usar findFirst/findMany, no findUnique.
       - Ordena a los empleados dentro de cada departamento; si hubiera varios departamentos con el mismo nombre, quedarían agrupados por departamento, no en una lista global ordenada como con el primer enfoque.
       - Incluye datos extra del departamento y puede requerir dos consultas SQL por defecto (query), aunque con relationLoadStrategy: 'join' sería una.
       - Conclusión: para obtener la lista plana de empleados de I+D ordenada, el primer enfoque (prisma.empleado.findMany) es más directo y coincide con la salida esperada. El segundo es útil si además se quisiera mostrar el departamento como contenedor o agrupar empleados por departamento.
   - **Prompt adicional 2:**
     > ¿Cómo traduce Prisma el filtro de relación departamento: { nombre: 'I+D' } a SQL (JOIN vs EXISTS) y qué pasa con los empleados que tienen idDepartamento = null?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma traduce departamento: { nombre: 'I+D' } (equivale a departamento: { is: { nombre: 'I+D' } }) a una condición de semi-join sobre la tabla relacionada; según el motor/versión se materializa como EXISTS o IN (SELECT ... FROM departamento WHERE nombre = 'I+D'), o un JOIN optimizado por PostgreSQL.
       - El efecto es el de un INNER JOIN conceptual: solo devuelve empleados para los que existe un departamento relacionado con nombre = 'I+D', sin duplicar filas.
       - Los empleados con idDepartamento = null quedan excluidos: no existe fila en departamento que cumpla la relación, y en SQL tanto EXISTS como NULL IN (...) no producen verdadero.
       - Si el JOIN fuera LEFT JOIN, esos empleados tendrían todas las columnas de departamento a NULL, y la condición d.nombre = 'I+D' seguiría siendo falsa/desconocida, así que también quedarían fuera.
       - Para incluir empleados sin departamento habría que combinar explícitamente con OR y { idDepartamento: null }, cosa que este ejercicio no quiere.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-30.png)
7. **Justificación técnica personal**
   - Usa `prisma.empleado.findMany` filtrando por la relación `where: { departamento: { nombre: 'I+D' } }` y ordenando por `[{ apellido1: 'asc' }, { apellido2: 'asc' }, { nombre: 'asc' }]`. Es más directo que consultar por `departamento` porque devuelve directamente un array plano de empleados ya ordenado. Aprendí a filtrar por atributos de una relación N:1.

---

### Ejercicio 32: Muestra los empleados de Sistemas, Contabilidad e I+D con el mismo orden

1. **Pregunta**
   - **Número:** 32
   - **Enunciado:** Muestra los empleados de Sistemas, Contabilidad e I+D con el mismo orden.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 32: "Muestra los empleados de Sistemas, Contabilidad e I+D con el mismo orden". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: {
         departamento: {
           is: {
             nombre: { in: ['Sistemas', 'Contabilidad', 'I+D'] },
           },
         },
       },
       orderBy: [
         { apellido1: 'asc' },
         { apellido2: 'asc' },
         { nombre: 'asc' },
       ],
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo se combina un filtro de relación con el operador in ({ departamento: { nombre: { in: ['Sistemas', 'Contabilidad', 'I+D'] } } })?
     - *Resumen de la respuesta / aprendizaje:*
       - El filtro de relación se anida dentro de where: departamento recibe un objeto de filtro del modelo Departamento, y en su interior se aplica el filtro escalar nombre: { in: [...] }.
       - departamento: { nombre: { in: ['Sistemas', 'Contabilidad', 'I+D'] } } es la forma abreviada de departamento: { is: { nombre: { in: [...] } } }; ambas comprueban que el departamento relacionado tenga uno de esos nombres.
       - Prisma lo traduce a SQL con JOIN/EXISTS entre empleado y departamento y la condición d.nombre IN ('Sistemas', 'Contabilidad', 'I+D').
       - Los empleados con idDepartamento: null no cumplen la condición de relación y quedan fuera.
       - Puede combinarse con otros criterios de Empleado en el mismo where (se unen con AND implícito), por ejemplo where: { departamento: { is: { nombre: { in: [...] } } }, apellido2: { not: null } }.
       - El orderBy va al mismo nivel que where, no dentro del filtro de relación.
   - **Prompt adicional 2:**
     > ¿Por qué es mejor filtrar por departamento.nombre con in que consultar primero los IDs de esos departamentos y hacer una segunda consulta?
     - *Resumen de la respuesta / aprendizaje:*
       - Filtrar directamente con departamento: { nombre: { in: [...] } } se resuelve en una sola consulta Prisma/SQL; PostgreSQL hace el JOIN/EXISTS entre empleado y departamento y elige el plan más eficiente.
       - La alternativa en dos pasos (buscar primero los id de los departamentos por nombre y luego empleado.findMany({ where: { idDepartamento: { in: ids } } })) implica dos viajes a la base, más código y un array intermedio.
       - También evita problemas de consistencia: entre las dos consultas los departamentos podrían cambiar; la consulta única lee ambos datos de forma coherente en una sola sentencia.
       - La consulta relacional es más declarativa y legible, y refleja directamente la pregunta del ejercicio; además incluye automáticamente todos los departamentos cuyo nombre coincida, sin preocuparse por IDs concretos.
       - El enfoque en dos pasos solo tendría sentido si los IDs ya se necesitaran por separado o se fueran a reutilizar en varias consultas; para este caso, la consulta única con filtro de relación es preferible.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-31.png)
7. **Justificación técnica personal**
   - Filtra con `where: { departamento: { nombre: { in: ['Sistemas', 'Contabilidad', 'I+D'] } } }` manteniendo el `orderBy` por `apellido1`, `apellido2` y `nombre`. Evita hacer dos consultas separadas (buscar IDs y luego empleados) resolviéndolo en un solo paso declarativo. Aprendí a combinar filtros `in` dentro de relaciones.

---

### Ejercicio 33: Encuentra los empleados de departamentos cuyo presupuesto quede fuera del intervalo de 100 000 a 200 000 €

1. **Pregunta**
   - **Número:** 33
   - **Enunciado:** Encuentra los empleados de departamentos cuyo presupuesto quede fuera del intervalo de 100 000 a 200 000 €.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 33: "Encuentra los empleados de departamentos cuyo presupuesto quede fuera del intervalo de 100 000 a 200 000 €". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: {
         departamento: {
           is: {
             NOT: {
               presupuesto: { gte: 100000, lte: 200000 },
             },
           },
         },
       },
       orderBy: { id: 'asc' },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué ocurre con los empleados sin departamento (Jorge Salas y Eva Marín) al filtrar por departamento: { OR: [...] } o departamento: { NOT: ... }? ¿Deben aparecer o quedar fuera?
     - *Resumen de la respuesta / aprendizaje:*
       - Jorge Salas y Eva Marín tienen idDepartamento: null, por lo que no tienen ningún departamento relacionado que evaluar; deben quedar fuera del resultado.
       - Tanto departamento: { is: { OR: [{ presupuesto: { lt: 100000 } }, { presupuesto: { gt: 200000 } }] } } como departamento: { is: { NOT: { presupuesto: { gte: 100000, lte: 200000 } } } } colocan OR/NOT dentro del filtro de la relación: exigen que exista un departamento relacionado que cumpla la condición. Sin relación, la condición de relación es falsa y el empleado se excluye.
       - En SQL, con JOIN/EXISTS sobre departamento, un id_departamento nulo no encuentra fila relacionada y no pasa el WHERE.
       - Cuidado: si el NOT se pusiera en el nivel superior, por ejemplo where: { NOT: { departamento: { is: { presupuesto: { gte: 100000, lte: 200000 } } } } }, entonces los empleados sin departamento sí podrían colarse: el filtro relacional no encuentra coincidencia (falso) y el NOT externo lo convierte en verdadero. Para evitarlo habría que añadir idDepartamento: { not: null }.
       - Con la consulta anidada correcta, el resultado son solo los 4 empleados de Recursos Humanos e I+D (id 3, 5, 8 y 10).
   - **Prompt adicional 2:**
     > ¿Es equivalente poner el OR dentro de departamento: { OR: [...] } frente a poner OR: [{ departamento: { presupuesto: { lt: 100000 } } }, { departamento: { presupuesto: { gt: 200000 } } }]?
     - *Resumen de la respuesta / aprendizaje:*
       - Para esta relación uno-a-uno opcional (Empleado tiene un solo departamento), ambas formas son lógicamente equivalentes y devuelven los mismos 4 empleados:
       - departamento: { OR: [{ presupuesto: { lt: 100000 } }, { presupuesto: { gt: 200000 } }] } exige que el departamento relacionado cumpla una de las dos condiciones.
       - OR: [{ departamento: { presupuesto: { lt: 100000 } } }, { departamento: { presupuesto: { gt: 200000 } } }] exige que exista un departamento que cumpla la primera condición o uno que cumpla la segunda; al ser un único departamento, es lo mismo.
       - En ambos casos los empleados con idDepartamento: null quedan excluidos, porque ninguna de las comprobaciones de relación se cumple.
       - Diferencia práctica: la primera agrupa el OR dentro de un único filtro relacional, es más concisa y suele traducirse a un solo EXISTS/JOIN con OR interno. La segunda repite el filtro de relación en dos ramas del OR externo, lo que puede generar comprobaciones/subconsultas duplicadas (aunque PostgreSQL puede optimizarlas).
       - El OR externo es útil cuando se combinan campos o relaciones distintas; para condiciones sobre el mismo departamento, anidar el OR dentro de departamento es más claro y directo.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-32.png)
7. **Justificación técnica personal**
   - Aplica `is: { NOT: { presupuesto: { gte: 100000, lte: 200000 } } }` sobre la relación `departamento` (equivalente a `OR` con `lt: 100000` y `gt: 200000`), devolviendo únicamente los empleados de RRHH e I+D (Proyectos y Publicidad no tienen empleados, y los empleados sin departamento quedan excluidos). Aprendí a anidar operadores lógicos `OR`/`NOT` dentro de un filtro de relación.

---

### Ejercicio 34: Obtén los departamentos donde al menos un empleado carece de segundo apellido, sin repetir departamentos

1. **Pregunta**
   - **Número:** 34
   - **Enunciado:** Obtén los departamentos donde al menos un empleado carece de segundo apellido, sin repetir departamentos.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 34: "Obtén los departamentos donde al menos un empleado carece de segundo apellido, sin repetir departamentos". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         empleados: {
           some: {
             apellido2: null,
           },
         },
       },
       orderBy: { id: 'asc' },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué usar empleados: { some: { apellido2: null } } en Departamento garantiza que no se repitan departamentos sin necesidad de usar distinct?
     - *Resumen de la respuesta / aprendizaje:*
       - La consulta parte de Departamento, que es la entidad que se devuelve: cada fila de departamento se evalúa una sola vez.
       - empleados: { some: { apellido2: null } } es una condición booleana de existencia: «¿hay al menos un empleado relacionado que cumpla?». Prisma la traduce a un EXISTS/semi-join (o subconsulta IN), que no multiplica las filas del departamento.
       - Aunque un departamento tenga varios empleados con apellido2 nulo, la comprobación se satisface con el primero y el departamento se devuelve una única vez.
       - Solo un JOIN manual con empleado produciría una fila por cada empleado coincidente y exigiría DISTINCT o GROUP BY; el filtro relacional some evita ese problema de raíz, por lo que no hace falta distinct.
   - **Prompt adicional 2:**
     > ¿Qué diferencia habría si usáramos every: { apellido2: null } en lugar de some: { apellido2: null } con los datos de prueba (Sistemas y Contabilidad)?
     - *Resumen de la respuesta / aprendizaje:*
       - some: { apellido2: null } significa «existe al menos un empleado sin segundo apellido»; devuelve Sistemas y Contabilidad (cada uno tiene un empleado con apellido2: null).
       - every: { apellido2: null } significa «todos los empleados del departamento tienen apellido2: null»:
       - Sistemas quedaría fuera: Sara tiene null, pero Luis (Díaz) y David (López) no.
       - Contabilidad seguiría apareciendo: su único empleado, Mario, tiene apellido2: null.
       - Proyectos y Publicidad también aparecerían por verdad vacuía: no tienen empleados, así que «todos sus empleados cumplen» se considera verdadero.
       - Resultado con every: Contabilidad, Proyectos y Publicidad, no solo los departamentos con algún empleado sin segundo apellido.
       - Para exigir que el departamento tenga empleados y además todos carezcan de apellido2 habría que combinar some: {} con every: { apellido2: null }; para «al menos uno carece», some es el operador correcto.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-33.png)
7. **Justificación técnica personal**
   - Filtra `prisma.departamento.findMany` con `where: { empleados: { some: { apellido2: null } } }`, devolviendo Sistemas (por Sara Ruiz) y Contabilidad (por Mario León) sin duplicados. Usar `some` comprueba si existe al menos un empleado relacionado que cumpla la condición (equivalente a `EXISTS`), evitando el `JOIN` con filas repetidas. Aprendí a combinar filtros de existencia `some` con condiciones sobre campos opcionales (`null`).

## Bloque C · Relaciones opcionales (Ejercicios 35–39)

### Ejercicio 35: Muestra todos los empleados con su departamento, aunque no estén asignados a ninguno

1. **Pregunta**
   - **Número:** 35
   - **Enunciado:** Muestra todos los empleados con su departamento, aunque no estén asignados a ninguno.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 35: "Muestra todos los empleados con su departamento, aunque no estén asignados a ninguno". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       include: { departamento: true },
       orderBy: { id: 'asc' },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué include: { departamento: true } sin filtro where equivale conceptualmente a un LEFT OUTER JOIN desde Empleado hacia Departamento?
     - *Resumen de la respuesta / aprendizaje:*
       - La consulta parte de Empleado y no tiene where, así que deben conservarse todos los empleados.
       - include: { departamento: true } busca para cada empleado su departamento relacionado mediante departamento.id = empleado.id_departamento. Si idDepartamento es null o no hay coincidencia, la relación no existe.
       - Un LEFT OUTER JOIN hace exactamente eso: conserva todas las filas de la tabla izquierda (empleado) y rellena con NULL las columnas de la derecha (departamento) cuando no hay coincidencia.
       - Luego Prisma transforma esas columnas nulas en la propiedad anidada departamento: null, manteniendo el objeto Empleado completo.
       - Si se añadiera where: { idDepartamento: { not: null } }, las filas sin coincidencia se eliminarían y pasaría a comportarse como un INNER JOIN (como en el ejercicio 25).
       - Aunque Prisma internamente pueda resolver el include con consultas separadas, el resultado conceptual es el de un LEFT OUTER JOIN desde Empleado hacia Departamento.
   - **Prompt adicional 2:**
     > ¿Qué valor tiene la propiedad departamento en los empleados Jorge Salas y Eva Marín (idDepartamento: null), y cómo lo tipa TypeScript?
     - *Resumen de la respuesta / aprendizaje:*
       - En tiempo de ejecución, Jorge Salas y Eva Marín tienen idDepartamento: null, por lo que la propiedad anidada departamento vale exactamente null.
       - TypeScript la tipa como Departamento | null (dentro de (Empleado & { departamento: Departamento | null })[]), porque la relación departamento es opcional en el esquema.
       - Por eso no se puede acceder directamente a empleado.departamento.nombre sin comprobar antes; habría que usar optional chaining o una condición:
       - empleado.departamento?.nombre ?? 'Sin departamento'
       - La propiedad idDepartamento también está tipada como number | null y vale null en esos dos empleados.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-34.png)
7. **Justificación técnica personal**
   - Usa `prisma.empleado.findMany({ include: { departamento: true } })` sin filtrar por `idDepartamento`, devolviendo los 13 empleados (11 con su objeto `departamento` y 2 con `departamento: null`). Equivale a un `LEFT JOIN` porque conserva todos los empleados aunque no tengan relación asignada. Aprendí que `include` por sí solo nunca descarta registros padre/origen sin relación.

---

### Ejercicio 36: Encuentra los empleados pendientes de asignación

1. **Pregunta**
   - **Número:** 36
   - **Enunciado:** Encuentra los empleados pendientes de asignación.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 36: "Encuentra los empleados pendientes de asignación". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.findMany({
       where: { idDepartamento: null },
       orderBy: { id: 'asc' },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre filtrar por where: { idDepartamento: null } frente a where: { departamento: { is: null } } (o { departamento: null })?
     - *Resumen de la respuesta / aprendizaje:*
       - where: { idDepartamento: null } filtra directamente la clave foránea escalar: WHERE id_departamento IS NULL. Es la forma más simple y eficiente, sin necesidad de resolver la relación.
       - where: { departamento: { is: null } } expresa la ausencia de la relación: «el departamento relacionado no existe / es nulo». Prisma lo resuelve con la relación (y en PostgreSQL suele terminar comprobando id_departamento IS NULL o un LEFT JOIN sin coincidencia).
       - where: { departamento: null } es una forma abreviada equivalente a { departamento: { is: null } } para la relación opcional.
       - Con integridad referencial activa, las tres devuelven exactamente los mismos empleados: Jorge Salas y Eva Marín.
       - La única diferencia conceptual aparecería con datos corruptos sin restricción de clave foránea: un idDepartamento no nulo apuntando a un departamento inexistente no cumpliría idDepartamento: null, pero sí podría considerarse «sin departamento relacionado» con is: null. En este esquema la FK está garantizada.
       - En este ejercicio se prefiere idDepartamento: null por claridad y menor complejidad; departamento: { is: null } es útil cuando se razona sobre relaciones o se filtra por relaciones opcionales en consultas más complejas.
   - **Prompt adicional 2:**
     > ¿Por qué en relaciones 1:1 / N:1 opcionales se usa is: null en lugar de none: {}?
     - *Resumen de la respuesta / aprendizaje:*
       - none es un filtro para relaciones de tipo lista (1:N o N:M), como Departamento.empleados: empleados: { none: {} } significa «ningún empleado relacionado».
       - En una relación opcional a un único objeto (N:1 o 1:1), como Empleado.departamento, la propiedad no es una lista sino un objeto o null. Por eso los operadores son is / isNot o el valor directo null:
       - where: { departamento: { is: null } }
       - where: { departamento: null }
       - where: { departamento: { none: {} } } no es válido en Prisma para una relación to-one; none no existe en el tipo de filtro de relación única.
       - Para negar que exista relación en una lista se usaría none; para negar que exista un departamento relacionado en Empleado se usa is: null o departamento: null. En el caso del ejercicio, idDepartamento: null es equivalente y aún más directo.
       - Si se quisiera expresar «no tiene empleados» en Departamento, ahí sí sería correcto empleados: { none: {} }.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-35.png)
7. **Justificación técnica personal**
   - Filtra `prisma.empleado.findMany` con `where: { idDepartamento: null }` (o `departamento: { is: null }`), devolviendo únicamente a Jorge Salas y Eva Marín. Comprobar directamente la FK `idDepartamento: null` evita tocar la tabla `departamento`. Aprendí cómo diferenciar `is: null` (para relaciones singulares opcionales) de `none` (para relaciones 1:N).

---

### Ejercicio 37: Encuentra los departamentos que todavía no tienen personal

1. **Pregunta**
   - **Número:** 37
   - **Enunciado:** Encuentra los departamentos que todavía no tienen personal.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 37: "Encuentra los departamentos que todavía no tienen personal". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.findMany({
       where: {
         empleados: { none: {} },
       },
       orderBy: { id: 'asc' }, // opcional, para un orden determinista
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo funciona empleados: { none: {} } en Prisma y cuál es su equivalencia SQL (NOT EXISTS vs LEFT JOIN ... WHERE e.id IS NULL)?
     - *Resumen de la respuesta / aprendizaje:*
       - empleados: { none: {} } es un filtro sobre la relación de lista Departamento.empleados: se cumple si ningún empleado relacionado satisface la condición. Al estar vacío {}, basta con que no exista ningún empleado relacionado.
       - SQL equivalente con NOT EXISTS:
       - WHERE NOT EXISTS (
       - SELECT 1 FROM empleado e WHERE e.id_departamento = d.id
       - )
       - Prisma/PostgreSQL lo implementa conceptualmente como anti-join; los departamentos con empleados quedan fuera y no hay duplicados.
       - También equivale a un LEFT JOIN con comprobación de ausencia:
       - SELECT d.*
       - FROM departamento d
       - LEFT JOIN empleado e ON e.id_departamento = d.id
       - WHERE e.id IS NULL;
       - Ambas formas devuelven las filas de departamento sin coincidencia en empleado.
       - Si none llevara condición, por ejemplo none: { apellido2: null }, significaría «ningún empleado con apellido2 nulo»; un departamento vacío también lo cumpliría por verdad vacuía.
       - En este ejercicio devuelve Proyectos y Publicidad; es el operador opuesto a some: {} y distinto de every: {}, que también incluiría departamentos vacíos.
   - **Prompt adicional 2:**
     > ¿Por qué no se puede usar empleados: null en el modelo Departamento?
     - *Resumen de la respuesta / aprendizaje:*
       - En Departamento, empleados es una relación de lista (Empleado[]), no un objeto opcional: Prisma la representa siempre como un array (posiblemente vacío), nunca como null.
       - Por eso where: { empleados: null } no es válido en tipos ni tiene sentido: «no tiene empleados» se expresa con empleados: { none: {} } (o simplemente un array vacío en el resultado).
       - El null solo aplica a campos escalares opcionales (como Empleado.idDepartamento) o relaciones to-one opcionales (como Empleado.departamento: { is: null }).
       - En este modelo la clave foránea está en Empleado.idDepartamento, no en Departamento; un departamento sin personal no tiene una columna nula que comprobar, simplemente no hay filas relacionadas en empleado.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-36.png)
7. **Justificación técnica personal**
   - Consulta `prisma.departamento.findMany` con `where: { empleados: { none: {} } }`, devolviendo Proyectos y Publicidad. Al ser `empleados` una lista (`Empleado[]`), nunca es `null`, por lo que `none: {}` comprueba que no exista ningún empleado asociado (equivalente a `NOT EXISTS`). Aprendí el uso de `none` para detectar registros sin hijos en relaciones 1:N.

---

### Ejercicio 38: Muestra todos los empleados y departamentos en un listado conjunto; conserva tanto los empleados sin departamento como los departamentos sin empleados. Ordena por departamento, con los valores nulos al final

1. **Pregunta**
   - **Número:** 38
   - **Enunciado:** Muestra todos los empleados y departamentos en un listado conjunto; conserva tanto los empleados sin departamento como los departamentos sin empleados. Ordena por departamento, con los valores nulos al final.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 38: "Muestra todos los empleados y departamentos en un listado conjunto; conserva tanto los empleados sin departamento como los departamentos sin empleados. Ordena por departamento, con los valores nulos al final". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados = await prisma.empleado.findMany({
       include: { departamento: true },
   });

   const vacios = await prisma.departamento.findMany({
       where: { empleados: { none: {} } },
   });

   const listado: { empleado: Empleado | null; departamento: Departamento | null }[] = [
     ...empleados.map(({ departamento, ...empleado }) => ({
           empleado,
           departamento,
     })),
     ...vacios.map((departamento) => ({
           empleado: null,
           departamento,
     })),
   ].sort((a, b) => {
       if (!a.departamento) {
         return b.departamento ? 1 : (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0);
       }
       if (!b.departamento) return -1;

       return (
         a.departamento.nombre.localeCompare(b.departamento.nombre, 'es') ||
         a.departamento.id - b.departamento.id ||
         (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0)
       );
   });

   return listado;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué Prisma Client no tiene una operación equivalente directa a FULL OUTER JOIN y es necesario combinar dos consultas (empleados con departamento + departamentos sin empleados) en TypeScript?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma Client no expone un operador FULL OUTER JOIN porque su API de consultas es declarativa y parte de un modelo raíz: findMany devuelve Empleado[] o Departamento[], con relaciones cargadas mediante include/select (equivalentes a LEFT JOIN/INNER JOIN), pero no permite combinar en una sola consulta dos conjuntos de filas de modelos distintos con columnas nulas en ambos lados.
       - El resultado del ejercicio es una lista de objetos con forma { empleado: Empleado | null; departamento: Departamento | null }, que no corresponde al tipo de retorno de ningún modelo de Prisma; por eso hay que construirla en TypeScript.
       - La emulación se hace en dos consultas:
       - 1. Todos los empleados con include: { departamento: true } → cubre los empleados con y sin departamento (lado izquierdo del FULL OUTER JOIN).
       - 2. Departamentos con empleados: { none: {} } → añade solo los departamentos sin empleados (lado derecho sin coincidencia).
       - Luego se unen ambas listas con spreads/.map(), se normaliza la forma { empleado, departamento }, se elimina el departamento anidado del empleado y se ordena en JS colocando departamento: null al final.
       - La alternativa sería SQL crudo con $queryRaw (FULL OUTER JOIN ... ORDER BY ... NULLS LAST), pero la actividad no permite SQL crudo; además, usar dos consultas es sencillo y suficiente para este laboratorio. Se podrían lanzar en paralelo con Promise.all() para reducir la latencia.
   - **Prompt adicional 2:**
     > ¿Cómo se ordena en TypeScript el listado combinado para que los departamentos aparezcan alfabéticamente y los registros sin departamento (null) queden al final?
     - *Resumen de la respuesta / aprendizaje:*
       - Se usa .sort() sobre el array combinado con un comparador que trate primero los casos departamento === null:
       - listado.sort((a, b) => {
       - if (!a.departamento) {
       - return b.departamento ? 1 : (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0);
       - }
       - if (!b.departamento) return -1;
       - return (
       - a.departamento.nombre.localeCompare(b.departamento.nombre, 'es') ||
       - a.departamento.id - b.departamento.id ||
       - (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0)
       - );
       - });
       - Si a no tiene departamento y b sí, devuelve 1 para enviar a al final; si es al revés, devuelve -1.
       - Si ambos no tienen departamento, se desempata por empleado.id; si ambos tienen departamento, se comparan por departamento.nombre con localeCompare('es'), luego por departamento.id y por empleado.id.
       - localeCompare('es') da orden alfabético español; || encadena desempates cuando el anterior devuelve 0.
       - Conviene ordenar el array nuevo combinado, no los resultados originales de Prisma. Resultado con el seed: Proyectos, Publicidad, y al final Jorge Salas y Eva Marín.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-37.png)
7. **Justificación técnica personal**
   - Realiza dos consultas (`empleado.findMany({ include: { departamento: true } })` y `departamento.findMany({ where: { empleados: { none: {} } } })`) y las combina en un único array en TypeScript ordenando por nombre de departamento con los `null` al final. Al no existir `FULL OUTER JOIN` en Prisma sin SQL crudo, unir ambas partes sin solapamiento (los vacíos solo vienen de la segunda consulta) reproduce exactamente ese resultado. Aprendí a simular un `FULL OUTER JOIN` en TypeScript.

---

### Ejercicio 39: Muestra únicamente los casos sin relación: empleados sin departamento y departamentos vacíos, en un mismo listado

1. **Pregunta**
   - **Número:** 39
   - **Enunciado:** Muestra únicamente los casos sin relación: empleados sin departamento y departamentos vacíos, en un mismo listado.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 39: "Muestra únicamente los casos sin relación: empleados sin departamento y departamentos vacíos, en un mismo listado". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const empleados = await prisma.empleado.findMany({
       where: { idDepartamento: null },
       include: { departamento: true },
   });

   const vacios = await prisma.departamento.findMany({
       where: { empleados: { none: {} } },
   });

   const listado: { empleado: Empleado | null; departamento: Departamento | null }[] = [
     ...empleados.map(({ departamento, ...empleado }) => ({
           empleado,
           departamento,
     })),
     ...vacios.map((departamento) => ({
           empleado: null,
           departamento,
     })),
   ].sort((a, b) => {
       if (!a.departamento) {
         return b.departamento ? 1 : (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0);
       }
       if (!b.departamento) return -1;

       return (
         a.departamento.nombre.localeCompare(b.departamento.nombre, 'es') ||
         a.departamento.id - b.departamento.id ||
         (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0)
       );
   });

   return listado;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué equivalente SQL tiene este ejercicio (FULL OUTER JOIN ... WHERE e.id IS NULL OR d.id IS NULL) y cómo se traduce a dos consultas Prisma combinadas en TypeScript?
     - *Resumen de la respuesta / aprendizaje:*
       - El equivalente SQL es un FULL OUTER JOIN filtrado para quedarse solo con las filas sin coincidencia en ninguno de los dos lados:
       - SELECT e.*, d.*
       - FROM empleado e
       - FULL OUTER JOIN departamento d ON d.id = e.id_departamento
       - WHERE e.id IS NULL OR d.id IS NULL;
       - d.id IS NULL → empleados sin departamento.
       - e.id IS NULL → departamentos sin empleados.
       - También equivale a dos anti-joins unidos:
       - SELECT ... FROM empleado e WHERE e.id_departamento IS NULL
       - UNION ALL
       - SELECT ... FROM departamento d
       - WHERE NOT EXISTS (SELECT 1 FROM empleado e WHERE e.id_departamento = d.id);
       - En Prisma no hay FULL OUTER JOIN directo; se emula con dos consultas:
       - 1. prisma.empleado.findMany({ where: { idDepartamento: null }, include: { departamento: true } }) → empleados sin departamento.
       - 2. prisma.departamento.findMany({ where: { empleados: { none: {} } } }) → departamentos vacíos.
       - En TypeScript se transforman ambas:
       - empleados → { empleado, departamento: null };
       - departamentos vacíos → { empleado: null, departamento }.
       - Se concatenan con spreads en un único array { empleado: Empleado | null; departamento: Departamento | null }[] y se ordena con .sort() por nombre de departamento usando localeCompare('es'), colocando los departamento: null al final y desempatando por id.
       - Resultado con el seed: Proyectos, Publicidad (departamentos vacíos, empleado: null) y luego Jorge Salas y Eva Marín (empleados sin departamento, departamento: null).
   - **Prompt adicional 2:**
     > ¿Por qué conviene normalizar cada fila del listado combinado (por ejemplo con un objeto común `{ departamento, empleado }` o un discriminador de tipo) antes de devolverlo?
     - *Resumen de la respuesta / aprendizaje:*
       - Las dos consultas devuelven entidades distintas (Empleado con departamento anidado y Departamento suelto); normalizarlas a una forma común { empleado, departamento } hace que todos los elementos del array tengan la misma estructura y tipo.
       - Se evita mezclar objetos con propiedades distintas (por ejemplo, unos con departamento anidado y otros con departamento como raíz), lo que complicaría el consumo, la serialización JSON, el renderizado en la interfaz y el ordenamiento.
       - La forma { empleado: Empleado | null; departamento: Departamento | null } deja explícito que siempre hay un lado principal y el otro puede ser null, y coincide con el tipo esperado del ejercicio.
       - Al separar ({ departamento, ...empleado }) se extrae el empleado «limpio» sin el departamento anidado, manteniendo una sola representación del departamento en la propiedad departamento.
       - Alternativamente, un discriminador de tipo (por ejemplo { tipo: 'empleado', empleado } | { tipo: 'departamento', departamento }) permite a TypeScript estrechar el tipo con if/switch y garantizar acceso seguro sin comprobar null por separado; es útil cuando las dos variantes tienen campos muy distintos o se quiere exhaustividad en el tratamiento.
       - En este ejercicio, como la estructura pedida es { empleado, departamento } con ambos anulables, esa normalización es la más directa y coherente.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-38.png)
7. **Justificación técnica personal**
   - Realiza dos consultas (`empleado.findMany({ where: { idDepartamento: null }, include: { departamento: true } })` para Jorge Salas y Eva Marín, y `departamento.findMany({ where: { empleados: { none: {} } } })` para Proyectos y Publicidad), normaliza ambas al formato `{ empleado, departamento }` y las ordena en TypeScript. Equivale a un `FULL OUTER JOIN` excluyendo la intersección. Aprendí a combinar registros huérfanos de ambos lados de una relación 1:N opcional.

## Bloque D · Agregación y agrupación (Ejercicios 40–50)

### Ejercicio 40: Calcula el presupuesto total de la empresa

1. **Pregunta**
   - **Número:** 40
   - **Enunciado:** Calcula el presupuesto total de la empresa.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 40: "Calcula el presupuesto total de la empresa". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.aggregate({
       _sum: {
         presupuesto: true,
       },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué estructura devuelve prisma.departamento.aggregate({ _sum: { presupuesto: true } }) y por qué _sum.presupuesto es de tipo number | null?
     - *Resumen de la respuesta / aprendizaje:*
       - aggregate({ _sum: { presupuesto: true } }) devuelve un objeto con la forma:
       - {
       - _sum: {
       - presupuesto: number | null;
       - };
       - }
       - No devuelve un array ni un número plano.
       - En SQL equivale a SELECT SUM(presupuesto) FROM departamento, que devuelve un único escalar.
       - _sum.presupuesto es number | null porque, si no hay filas que sumar, SUM() en PostgreSQL devuelve NULL; Prisma refleja eso en el tipo. Con los datos del seed vale 1035000.
       - Si se necesita un número seguro: resumen._sum.presupuesto ?? 0; si se quieren agregar más campos, se añaden dentro de _sum o con otros operadores (_avg, _min, _max, _count).
   - **Prompt adicional 2:**
     > ¿Por qué es mejor usar aggregate en la base de datos que traer todos los departamentos con findMany() y sumar con .reduce() en JavaScript?
     - *Resumen de la respuesta / aprendizaje:*
       - aggregate({ _sum: { presupuesto: true } }) ejecuta SUM(presupuesto) en PostgreSQL y devuelve un único valor; la base hace el trabajo y solo viaja el resultado.
       - findMany() + .reduce() obliga a transferir todos los departamentos (y sus columnas) a la aplicación, consumir memoria y recorrerlos en JavaScript; con tablas grandes es mucho más lento y menos escalable.
       - El agregado en base aprovecha el optimizador y los recursos de PostgreSQL, reduce tráfico de red y evita traer datos que no se van a usar; además expresa directamente la intención del cálculo.
       - Prisma tipa el resultado ({ _sum: { presupuesto: number | null } }) y permite añadir where para sumar solo un subconjunto si hiciera falta.
       - Solo convendría sumar en JS si ya se necesitaran las filas para otra cosa o si el cálculo fuera personalizado y no se pudiera expresar con las agregaciones de Prisma (sin SQL crudo). Para el presupuesto total, aggregate es la opción correcta y eficiente.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-39.png)
7. **Justificación técnica personal**
   - Usa `prisma.departamento.aggregate({ _sum: { presupuesto: true } })`, equivalente a `SELECT SUM(presupuesto) FROM departamento`. Se delega la suma a PostgreSQL en lugar de usar `.reduce()` en JS, evitando transferir filas innecesarias, y se maneja el posible `null` con `?? 0` por si la tabla estuviera vacía. Aprendí a usar `aggregate` con `_sum` y por qué devuelve `number | null`.

---

### Ejercicio 41: Calcula el presupuesto medio por departamento

1. **Pregunta**
   - **Número:** 41
   - **Enunciado:** Calcula el presupuesto medio por departamento.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 41: "Calcula el presupuesto medio por departamento". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.aggregate({
       _avg: {
         presupuesto: true,
       },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo incluye _avg: { presupuesto: true } a los departamentos con presupuesto 0 (Proyectos y Publicidad) en el cálculo de la media?
     - *Resumen de la respuesta / aprendizaje:*
       - _avg: { presupuesto: true } ejecuta AVG(presupuesto) sobre todas las filas de departamento; los ceros son valores válidos, no nulos.
       - Proyectos y Publicidad aportan 0 al numerador, pero sí cuentan en el denominador (7 departamentos), por lo que bajan la media:
       - 1 035 000 / 7 = 147 857,142857...
       - AVG solo ignoraría NULL, y presupuesto no es nullable; por eso ambos departamentos con 0 entran en el cálculo.
       - Si se quisiera excluirlos habría que añadir un filtro en el agregado, por ejemplo:
       - prisma.departamento.aggregate({
       - _avg: { presupuesto: true },
       - where: { presupuesto: { gt: 0 } },
       - });
       - En ese caso la media sería 1 035 000 / 5 = 207 000.
       - Para la media pedida en el ejercicio, sin filtro, los ceros deben incluirse.
   - **Prompt adicional 2:**
     > ¿En qué se diferenciaría si presupuesto fuera opcional (null) al calcular AVG() en PostgreSQL?
     - *Resumen de la respuesta / aprendizaje:*
       - En PostgreSQL, AVG(presupuesto) ignora los valores NULL: no suman al numerador y tampoco cuentan en el denominador.
       - Un valor 0, en cambio, sí cuenta como valor válido y entra en el denominador; por eso Proyectos y Publicidad bajan la media actual.
       - Si presupuesto fuera opcional (Float?) y esos dos departamentos tuvieran null en lugar de 0, la media sería 1 035 000 / 5 = 207 000 (solo los 5 departamentos con valor no nulo).
       - Si todos los valores fueran NULL o no hubiera filas, AVG devolvería NULL; Prisma mantiene el tipo number | null en _avg.presupuesto.
       - Añadir where: { presupuesto: { not: null } } no cambiaría el resultado de AVG, porque ya ignora los NULL; solo sería útil si se combinara con otros recuentos o agregados.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-40.png)
7. **Justificación técnica personal**
   - Emplea `prisma.departamento.aggregate({ _avg: { presupuesto: true } })`, equivalente a `SELECT AVG(presupuesto) FROM departamento`. Al ser `0` un valor numérico válido (no `null`), Proyectos y Publicidad cuentan en el divisor (7 departamentos). Aprendí cómo calcula PostgreSQL `AVG()` y cómo se accede a `_avg.presupuesto`.

---

### Ejercicio 42: Obtén el presupuesto mínimo y el máximo

1. **Pregunta**
   - **Número:** 42
   - **Enunciado:** Obtén el presupuesto mínimo y el máximo.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 42: "Obtén el presupuesto mínimo y el máximo". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.departamento.aggregate({
       _min: {
         presupuesto: true,
       },
       _max: {
         presupuesto: true,
       },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué conviene pedir _min y _max dentro de una única llamada a aggregate() en lugar de hacer dos consultas separadas?
     - *Resumen de la respuesta / aprendizaje:*
       - Una sola llamada a aggregate({ _min: { presupuesto: true }, _max: { presupuesto: true } }) genera una única consulta SQL con MIN(presupuesto) y MAX(presupuesto), por lo que PostgreSQL suele resolver ambos extremos en un solo recorrido de la tabla.
       - Se reduce el número de viajes/round-trips a la base de datos y el coste de planificación/ejecución frente a dos aggregate separados, que implicarían dos consultas y dos accesos a los datos.
       - Ambas cifras se leen de la misma instantánea de los datos: si algo cambiara entre dos consultas separadas, el mínimo y el máximo podrían ser incoherentes entre sí.
       - El código queda más simple y con un único objeto de resultado { _min, _max }, manteniendo los mismos tipos number | null.
       - Solo tendría sentido separarlas si cada agregado necesitara un where distinto o si se fuera a reutilizar una parte en otro lugar.
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay entre usar aggregate({ _min, _max }) frente a usar findFirst con orderBy + take: 1?
     - *Resumen de la respuesta / aprendizaje:*
       - aggregate({ _min, _max }) devuelve los valores escalares mínimo y máximo dentro de un objeto { _min: { presupuesto }, _max: { presupuesto } }, ambos en una sola consulta. No devuelve el departamento ni otros campos.
       - findFirst({ orderBy: { presupuesto: 'asc' }, take: 1 }) devuelve un objeto Departamento completo del extremo correspondiente; para obtener mínimo y máximo harían falta dos consultas (asc y desc) y extraer luego presupuesto.
       - Si hay empates, aggregate devuelve el valor extremo una sola vez; findFirst devuelve un único departamento empatado elegido de forma arbitraria salvo que se añada un orderBy con desempate (por ejemplo id).
       - Con tablas vacías, aggregate devuelve { _min: { presupuesto: null }, _max: { presupuesto: null } }; findFirst devuelve null.
       - En rendimiento, orderBy + take puede aprovechar un índice y devolver una fila, pero implica dos consultas para ambos extremos y más datos; aggregate calcula ambos valores juntos y es más directo para cifras.
       - Se elige aggregate cuando se quieren los valores mínimo/máximo (como en este ejercicio); se elige findFirst/findMany cuando se necesita el registro del departamento. Para obtener todos los departamentos que empatan en el mínimo/máximo, el patrón correcto es calcular primero el valor con aggregate y luego findMany({ where: { presupuesto: valor } }).
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-41.png)
7. **Justificación técnica personal**
   - Combina `_min: { presupuesto: true }` y `_max: { presupuesto: true }` en un solo `prisma.departamento.aggregate`, equivalente a `SELECT MIN(presupuesto), MAX(presupuesto) FROM departamento`. Resuelve ambos valores en una única consulta SQL (0 y 375 000 €). Aprendí a agrupar varias métricas de agregación en un único `aggregate`.

---

### Ejercicio 43: Muestra los departamentos que tienen el presupuesto mínimo, incluyendo empates

1. **Pregunta**
   - **Número:** 43
   - **Enunciado:** Muestra los departamentos que tienen el presupuesto mínimo, incluyendo empates.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 43: "Muestra los departamentos que tienen el presupuesto mínimo, incluyendo empates". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const { _min } = await prisma.departamento.aggregate({
       _min: { presupuesto: true },
   });

   const minimo = _min.presupuesto;
   if (minimo === null) return [];

   const departamentos: Departamento[] = await prisma.departamento.findMany({
       where: { presupuesto: minimo },
       orderBy: { id: 'asc' },
   });

   return departamentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué no basta con orderBy: { presupuesto: 'asc' } y take: 1 si queremos incluir empates (Proyectos y Publicidad con 0 €)?
     - *Resumen de la respuesta / aprendizaje:*
       - orderBy: { presupuesto: 'asc' }, take: 1 ordena todos los departamentos por presupuesto y luego corta a una sola fila.
       - Como Proyectos y Publicidad empatan en 0, solo se devolvería uno de los dos (el que PostgreSQL coloque primero); el otro se perdería, aunque se añada id como desempate, porque el desempate solo decide cuál aparece, no incluye a ambos.
       - Para incluir todos los empates hay que obtener primero el valor mínimo con aggregate({ _min: ... }) y después findMany({ where: { presupuesto: minimo } }), que devuelve todos los departamentos con ese valor.
       - Alternativas equivalentes serían una subconsulta SQL con WHERE presupuesto = (SELECT MIN(presupuesto) ...) (requeriría SQL crudo) o traer ordenados y filtrar en JS por el primer valor, menos eficiente. En Prisma sin SQL crudo, el patrón aggregate + findMany es el adecuado.
   - **Prompt adicional 2:**
     > ¿Por qué en Prisma hay que resolverlo en dos pasos (primero aggregate _min y luego findMany con where) en lugar de una subconsulta SQL en WHERE?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma Client no es un constructor de SQL arbitrario: where solo acepta filtros tipados sobre campos del modelo con valores literales o, como mucho, referencias a columnas de la misma fila; no permite incrustar subconsultas ni expresiones de agregación como WHERE presupuesto = (SELECT MIN(presupuesto) FROM departamento).
       - aggregate y findMany son operaciones separadas: aggregate devuelve un resultado agregado (_min.presupuesto) y ese valor se pasa después como filtro literal a findMany.
       - Resolverlo en dos pasos permite comprobar si el mínimo es null (tabla vacía), mantener el tipado (number | null) y devolver Departamento[] fácilmente; además solo se transfieren los departamentos que realmente empatan en el mínimo.
       - La subconsulta SQL solo sería posible con SQL crudo ($queryRaw), prohibido en la actividad. Otra alternativa sería traer todos ordenados y filtrar en JS, pero es menos eficiente y más verbosa que aggregate + findMany.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-42.png)
7. **Justificación técnica personal**
   - Calcula primero el mínimo con `aggregate({ _min: { presupuesto: true } })` y después busca todos los departamentos cuyo `presupuesto` coincida con ese valor mediante `findMany`. De este modo devuelve tanto a Proyectos como a Publicidad (empate en 0 €), cosa que `take: 1` habría omitido. Aprendí a manejar empates en extremos usando dos pasos en Prisma.

---

### Ejercicio 44: Muestra los departamentos que tienen el presupuesto máximo, incluyendo empates

1. **Pregunta**
   - **Número:** 44
   - **Enunciado:** Muestra los departamentos que tienen el presupuesto máximo, incluyendo empates.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 44: "Muestra los departamentos que tienen el presupuesto máximo, incluyendo empates". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const { _max } = await prisma.departamento.aggregate({
       _max: { presupuesto: true },
   });

   const maximo = _max.presupuesto;
   if (maximo === null) return [];

   const departamentos: Departamento[] = await prisma.departamento.findMany({
       where: { presupuesto: maximo },
       orderBy: { id: 'asc' },
   });

   return departamentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué ocurre si la tabla departamento estuviera vacía y _max.presupuesto devolviera null? ¿Cómo debe protegerse el segundo paso?
     - *Resumen de la respuesta / aprendizaje:*
       - Con la tabla departamento vacía, PostgreSQL devuelve NULL para MAX(presupuesto), y Prisma retorna:
       - { _max: { presupuesto: null } }
       - (el objeto existe; el null está en la propiedad).
       - presupuesto no es nullable en el esquema, así que pasar null directamente a where: { presupuesto: maximo } no es correcto y puede fallar la validación/tipeo o generar una condición IS NULL sin sentido.
       - El segundo paso debe protegerse antes de ejecutar findMany:
       - const maximo = _max.presupuesto;
       - if (maximo === null) return [];
       - Así se devuelve [] (no hay departamentos con presupuesto máximo) y TypeScript estrecha maximo a number para usarlo con seguridad en where: { presupuesto: maximo }.
       - Lo mismo aplica al _avg o _min; para _count el resultado es un número (0 en tabla vacía), por lo que no necesita guard.
   - **Prompt adicional 2:**
     > ¿Cuál sería la equivalencia conceptual en SQL de estos dos pasos (subconsulta escalar en WHERE)?
     - *Resumen de la respuesta / aprendizaje:*
       - Los dos pasos de Prisma equivalen a una consulta SQL con subconsulta escalar en el WHERE:
       - SELECT *
       - FROM departamento
       - WHERE presupuesto = (
       - SELECT MAX(presupuesto) FROM departamento
       - )
       - ORDER BY id ASC;
       - Para el mínimo se cambia por MIN(presupuesto).
       - También se puede expresar con un JOIN a una subconsulta o CTE:
       - WITH extremo AS (
       - SELECT MAX(presupuesto) AS valor FROM departamento
       - )
       - SELECT d.*
       - FROM departamento d
       - JOIN extremo e ON d.presupuesto = e.valor;
       - La igualdad devuelve todos los departamentos empatados en el valor extremo, no solo uno.
       - Si la tabla está vacía, MAX()/MIN() devuelven NULL; presupuesto = NULL no es verdadero (UNKNOWN), por lo que la consulta SQL devuelve 0 filas, igual que el guard if (maximo === null) return [] en Prisma.
       - Matiz: la subconsulta SQL se ejecuta en una única sentencia y ve una misma instantánea; las dos consultas Prisma separadas podrían, en teoría, observar cambios entre ambas si los datos se modificaran, aunque en este laboratorio de lectura no afecta.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-43.png)
7. **Justificación técnica personal**
   - Obtiene el máximo con `aggregate({ _max: { presupuesto: true } })` y, comprobando que no sea `null`, filtra con `findMany({ where: { presupuesto: max } })`. Aunque en los datos de prueba solo I+D alcanza 375 000 €, el patrón garantiza incluir cualquier empate futuro. Aprendí a proteger la segunda consulta cuando el agregado puede devolver `null`.

---

### Ejercicio 45: Cuenta los empleados de toda la empresa

1. **Pregunta**
   - **Número:** 45
   - **Enunciado:** Cuenta los empleados de toda la empresa.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 45: "Cuenta los empleados de toda la empresa". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.count();
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre usar prisma.empleado.count() sin argumentos frente a findMany().then(e => e.length)?
     - *Resumen de la respuesta / aprendizaje:*
       - prisma.empleado.count() ejecuta SELECT COUNT(*) en PostgreSQL y devuelve directamente un number; solo viaja el total.
       - findMany().then(e => e.length) trae todas las filas completas a la aplicación, las hidrata como objetos y luego cuenta la longitud en JavaScript; es mucho más lento y consume red y memoria, sobre todo con tablas grandes.
       - Aunque funcionalmente den el mismo total (13 con el seed), count() es la operación adecuada para contar; además admite where y opciones como select para contar subconjuntos o por campos.
       - findMany().length solo tendría sentido si ya se necesitaran las filas para otra cosa; incluso entonces sería preferible findMany({ select: { id: true } }) para traer menos datos si solo se va a contar.
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay entre count() y aggregate({ _count: true })? ¿Cuál es más directo aquí?
     - *Resumen de la respuesta / aprendizaje:*
       - prisma.empleado.count() es la operación específica para contar: ejecuta SELECT COUNT(*) FROM empleado y devuelve directamente un number (13 con el seed; 0 si está vacía).
       - prisma.empleado.aggregate({ _count: true }) también cuenta, pero devuelve un objeto con la forma { _count: { ... } } (recuentos por campo y _all), por lo que habría que acceder a resultado._count._all; es más verboso para un simple total.
       - La ventaja de aggregate es que permite combinar _count con otros agregados (_sum, _avg, _min, _max) en una sola consulta; la de count() es la simplicidad y el retorno directo.
       - Para «cuenta los empleados de toda la empresa», count() sin argumentos es la forma más directa, clara y eficiente; y acepta where si se quiere contar un subconjunto.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-44.png)
7. **Justificación técnica personal**
   - Llama directamente a `prisma.empleado.count()`, equivalente a `SELECT COUNT(*) FROM empleado`, que devuelve el número `13`. Frente a traer todas las filas con `findMany()` y medir `.length`, `count()` evita transferir datos y solo devuelve un entero desde PostgreSQL. Aprendí cuándo usar `count()` frente a `aggregate`.

---

### Ejercicio 46: Cuenta los empleados que tienen segundo apellido

1. **Pregunta**
   - **Número:** 46
   - **Enunciado:** Cuenta los empleados que tienen segundo apellido.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 46: "Cuenta los empleados que tienen segundo apellido". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   return prisma.empleado.count({
       where: {
         apellido2: { not: null },
       },
   });
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre prisma.empleado.count({ where: { apellido2: { not: null } } }) frente a prisma.empleado.count({ select: { apellido2: true } })?
     - *Resumen de la respuesta / aprendizaje:*
       - prisma.empleado.count({ where: { apellido2: { not: null } } })
       - Filtra las filas con apellido2 IS NOT NULL y cuenta cuántas cumplen la condición.
       - SQL conceptual: SELECT COUNT(*) FROM empleado WHERE apellido2 IS NOT NULL.
       - Devuelve directamente un number: 10 con el seed.
       - prisma.empleado.count({ select: { apellido2: true } })
       - No filtra filas; cuenta los valores no nulos del campo seleccionado (COUNT(apellido2)).
       - Devuelve un objeto: { apellido2: 10 } (no un número suelto).
       - Si se quisiera también el total de filas habría que añadir _all: true: { _all: 13, apellido2: 10 }.
       - Diferencia clave: where decide qué filas entran y devuelve un número; select cuenta valores no nulos por campo y devuelve un objeto. Aquí coinciden en 10 porque la condición es precisamente «apellido2 no nulo», pero where es más general y directo para este filtro, mientras select sirve para obtener varios recuentos por campo en una sola consulta.
   - **Prompt adicional 2:**
     > ¿Cómo funciona COUNT(apellido2) en SQL frente a COUNT(*) WHERE apellido2 IS NOT NULL?
     - *Resumen de la respuesta / aprendizaje:*
       - COUNT(apellido2): cuenta las filas donde apellido2 no es NULL; COUNT sobre una columna ignora los NULL.
       - COUNT(*) WHERE apellido2 IS NOT NULL: primero filtra las filas con WHERE y luego cuenta todas las filas resultantes.
       - Para este caso ambos devuelven el mismo resultado: 10 con el seed.
       - Diferencias:
       - COUNT(*) sin WHERE contaría también los NULL; COUNT(apellido2) nunca los cuenta.
       - COUNT(apellido2) no puede filtrar por otras columnas salvo que se añada WHERE; COUNT(*) WHERE ... acepta cualquier condición.
       - Si se combinara WHERE apellido2 IS NOT NULL con COUNT(apellido1), contaría solo los apellido1 no nulos entre esas filas, no todas las filas filtradas.
       - En PostgreSQL ambos devuelven bigint; Prisma lo expone como number. Con la tabla vacía o todos los valores NULL, ambos devuelven 0.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-45.png)
7. **Justificación técnica personal**
   - Usa `prisma.empleado.count({ where: { apellido2: { not: null } } })` (o `count({ select: { apellido2: true } })`), devolviendo `11` al excluir a Mario León y Sara Ruiz. Tanto filtrar por `not: null` como contar el campo con `select` ignoran los valores `null`. Aprendí que `count` en Prisma también admite `where` y `select` para contar columnas no nulas.

---

### Ejercicio 47: Cuenta los empleados de cada departamento con personal; muestra nombre y número de empleados

1. **Pregunta**
   - **Número:** 47
   - **Enunciado:** Cuenta los empleados de cada departamento con personal; muestra nombre y número de empleados.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 47: "Cuenta los empleados de cada departamento con personal; muestra nombre y número de empleados". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       where: {
         empleados: { some: {} },
       },
       select: {
         nombre: true,
         _count: {
           select: { empleados: true },
         },
       },
       orderBy: { id: 'asc' },
   });

   const recuentos: { nombre: string; empleados: number }[] =
   departamentos.map(({ nombre, _count }) => ({
         nombre,
         empleados: _count.empleados,
   }));

   return recuentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué prisma.empleado.groupBy({ by: ['idDepartamento'] }) no permite obtener directamente el nombre del departamento, y por qué es más cómodo usar prisma.departamento.findMany con select: { nombre: true, _count: { select: { empleados: true } } } y where: { empleados: { some: {} } }?
     - *Resumen de la respuesta / aprendizaje:*
       - prisma.empleado.groupBy({ by: ['idDepartamento'], _count: { _all: true } }) solo puede agrupar y proyectar campos escalares de Empleado. nombre no pertenece a Empleado, sino a Departamento, y groupBy no admite include ni select de relaciones.
       - Su resultado sería algo como:
       - { idDepartamento: 1, _count: { _all: 3 } }
       - Es decir, el ID del departamento, no su nombre. Además, sin filtrar idDepartamento: { not: null } aparecería un grupo con idDepartamento: null (Jorge Salas y Eva Marín), y sin having se incluirían departamentos con 0 empleados si se consultaran aparte.
       - Para obtener el nombre habría que hacer una segunda consulta a departamento.findMany({ where: { id: { in: ids } } }) y combinar ambos resultados en TypeScript mediante un Map o búsqueda por ID; son dos viajes a la base y más código.
       - En cambio:
       - prisma.departamento.findMany({
       - where: { empleados: { some: {} } },
       - select: {
       - nombre: true,
       - _count: { select: { empleados: true } },
       - },
       - })
       - parte directamente de Departamento, devuelve nombre y el recuento relacionado en una sola consulta, filtra los departamentos sin personal con some: {} y evita duplicados porque some es una comprobación de existencia.
       - Prisma resuelve _count sobre la relación como un conteo correlacionado o JOIN+GROUP BY en SQL; es la API pensada para «dame cada departamento y cuántos empleados tiene».
       - groupBy sería preferible si solo se necesitaran conteos por idDepartamento o agregaciones sobre columnas de Empleado sin mostrar datos de Departamento; aquí el resultado pide nombre y empleados, por lo que departamento.findMany con _count es más directo y cómodo.
   - **Prompt adicional 2:**
     > ¿Qué estructura exacta devuelve _count: { select: { empleados: true } } y qué pasa si también quisiéramos usar groupBy?
     - *Resumen de la respuesta / aprendizaje:*
       - _count: { select: { empleados: true } } dentro de findMany devuelve, por cada departamento, un objeto con esta forma exacta:
       - {
       - nombre: string;
       - _count: {
       - empleados: number;
       - };
       - }
       - Es decir, el resultado completo de la consulta es:
       - Array<{
       - nombre: string;
       - _count: { empleados: number };
       - }>
       - Con el seed:
       - {
       - nombre: 'Desarrollo',
       - _count: { empleados: 3 },
       - }
       - _count.empleados siempre es number (0 si no hay empleados, aunque con some: {} los departamentos vacíos quedan excluidos). Luego se aplana con .map() a { nombre, empleados }.
       - Si se usa groupBy sobre Empleado:
       - const grupos = await prisma.empleado.groupBy({
       - by: ['idDepartamento'],
       - where: { idDepartamento: { not: null } },
       - _count: { _all: true },
       - orderBy: { idDepartamento: 'asc' }, // opcional
       - });
       - devuelve una estructura distinta:
       - Array<{
       - idDepartamento: number;
       - _count: { _all: number };
       - }>
       - Por ejemplo:
       - [
       - { idDepartamento: 1, _count: { _all: 3 } },
       - { idDepartamento: 2, _count: { _all: 3 } },
       - { idDepartamento: 3, _count: { _all: 2 } },
       - { idDepartamento: 4, _count: { _all: 1 } },
       - { idDepartamento: 5, _count: { _all: 2 } },
       - ]
       - No incluye nombre porque groupBy solo maneja campos escalares del modelo Empleado. Para mostrarlo con nombre habría que hacer una segunda consulta:
       - const departamentos = await prisma.departamento.findMany({
       - where: { id: { in: grupos.map(g => g.idDepartamento) } },
       - select: { id: true, nombre: true },
       - });
       - y combinar ambos resultados en TypeScript mediante un Map por id. Son dos consultas y más código; por eso resulta más cómodo departamento.findMany con el _count de la relación, que obtiene nombre y recuento directamente en una sola consulta.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-46.png)
7. **Justificación técnica personal**
   - Parte de `prisma.departamento.findMany` filtrando `where: { empleados: { some: {} } }` y seleccionando `nombre` junto con `_count: { select: { empleados: true } }` (o combinando `groupBy` con un mapa de departamentos). De esta forma se obtiene directamente el nombre de los 5 departamentos con personal y su recuento en una consulta limpia. Aprendí que `groupBy` no incluye relaciones y que `_count` sobre la relación resuelve este caso directamente.

---

### Ejercicio 48: Muestra únicamente los departamentos con más de dos empleados, junto con su recuento

1. **Pregunta**
   - **Número:** 48
   - **Enunciado:** Muestra únicamente los departamentos con más de dos empleados, junto con su recuento.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 48: "Muestra únicamente los departamentos con más de dos empleados, junto con su recuento". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       select: {
         nombre: true,
         _count: {
           select: { empleados: true },
         },
       },
       orderBy: { id: 'asc' },
   });

   const recuentos: { nombre: string; empleados: number }[] = departamentos
   .filter(({ _count }) => _count.empleados > 2)
   .map(({ nombre, _count }) => ({
         nombre,
         empleados: _count.empleados,
   }));

   return recuentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Se puede usar having en prisma.empleado.groupBy({ by: ['idDepartamento'], _count: { id: true }, having: { id: { _count: { gt: 2 } } } })? ¿Cómo se obtiene luego el nombre del departamento?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí, la consulta es válida en Prisma 6.19.3:
       - const grupos = await prisma.empleado.groupBy({
       - by: ['idDepartamento'],
       - _count: { id: true },
       - having: {
       - id: {
       - _count: { gt: 2 },
       - },
       - },
       - orderBy: { idDepartamento: 'asc' }, // opcional
       - });
       - having equivale a HAVING COUNT(id) > 2; como id no es nulo, COUNT(id) es el número de empleados del grupo.
       - Estructura devuelta:
       - Array<{
       - idDepartamento: number | null;
       - _count: { id: number };
       - }>
       - Con el seed:
       - [
       - { idDepartamento: 1, _count: { id: 3 } },
       - { idDepartamento: 2, _count: { id: 3 } },
       - ]
       - SQL conceptual:
       - SELECT id_departamento, COUNT(id) AS count_id
       - FROM empleado
       - GROUP BY id_departamento
       - HAVING COUNT(id) > 2
       - ORDER BY id_departamento ASC;
       - groupBy solo devuelve idDepartamento, no nombre, porque nombre pertenece a Departamento y no se pueden incluir relaciones en groupBy. Hay que hacer una segunda consulta y cruzar por ID:
       - const ids = grupos
       - .map(g => g.idDepartamento)
       - .filter((id): id is number => id !== null);
       - const departamentos = await prisma.departamento.findMany({
       - where: { id: { in: ids } },
       - select: { id: true, nombre: true },
       - });
       - const nombres = new Map(
       - departamentos.map(({ id, nombre }) => [id, nombre])
       - );
       - const recuentos = grupos
       - .filter(g => g.idDepartamento !== null)
       - .map(g => ({
       - nombre: nombres.get(g.idDepartamento!)!,
       - empleados: g._count.id,
       - }));
       - Resultado final:
       - [
       - { nombre: 'Desarrollo', empleados: 3 },
       - { nombre: 'Sistemas', empleados: 3 },
       - ]
       - El grupo con idDepartamento: null (Jorge y Eva, 2 empleados) no pasa > 2; si el umbral pudiera incluirlo, convendría añadir where: { idDepartamento: { not: null } }.
       - Frente a departamento.findMany con _count de relación, groupBy + segunda consulta devuelve el mismo resultado pero requiere dos consultas; el _count de relación lo obtiene en una sola.
   - **Prompt adicional 2:**
     > ¿Por qué Prisma no permite filtrar por _count en el where de findMany (por ejemplo where: { _count: { empleados: { gt: 2 } } }) y hay que usar groupBy + having o filtrar en TypeScript?
     - *Resumen de la respuesta / aprendizaje:*
       - En Prisma, where de findMany solo admite filtros sobre campos escalares y filtros relacionales de existencia (some, every, none, is). No existe _count en DepartamentoWhereInput, por eso:
       - where: { _count: { empleados: { gt: 2 } } } // no válido
       - _count es una proyección/agregación que se pide en select/include (recuento de relaciones) o en groupBy; no es una condición de filtrado de filas.
       - Comparar un recuento requiere GROUP BY + HAVING COUNT(...) o una subconsulta correlacionada; some/none solo comprueban si existe al menos un registro, no cuántos hay.
       - Alternativas sin SQL crudo:
       - 1. groupBy con having: hace que PostgreSQL filtre los grupos con HAVING COUNT(id) > 2; solo devuelve idDepartamento y obliga a una segunda consulta para obtener nombre.
       - 2. findMany con _count de relación y filtrar en TypeScript: obtiene nombre y recuento en una sola consulta, pero trae todos los departamentos y filtra con .filter() en la aplicación.
       - Para este ejercicio, findMany + _count + .filter es más cómodo porque el volumen es pequeño y el nombre viene incluido; groupBy + having sería preferible si solo se necesitaran recuentos por ID o si se buscara que la base filtre una tabla grande antes de devolver resultados.
       - La solución con nombre y conteo filtrado en una sola sentencia SQL (HAVING o subconsulta en WHERE) requeriría SQL crudo, que la actividad no permite.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-47.png)
7. **Justificación técnica personal**
   - Usa `prisma.departamento.findMany` con `_count: { select: { empleados: true } }` y filtra en TypeScript con `.filter(({ _count }) => _count.empleados > 2)` (frente a `groupBy` + `having`, que requeriría una segunda consulta para obtener el nombre). Con los datos de prueba solo Desarrollo y Sistemas superan los 2 empleados (3 cada uno). Aprendí cómo funciona `having` en `groupBy` de Prisma y su limitación respecto a relaciones.

---

### Ejercicio 49: Muestra el recuento de todos los departamentos, incluidos los que tienen cero empleados

1. **Pregunta**
   - **Número:** 49
   - **Enunciado:** Muestra el recuento de todos los departamentos, incluidos los que tienen cero empleados.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 49: "Muestra el recuento de todos los departamentos, incluidos los que tienen cero empleados". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       select: {
         nombre: true,
         _count: {
           select: { empleados: true },
         },
       },
       orderBy: { id: 'asc' },
   });

   const recuentos: { nombre: string; empleados: number }[] =
   departamentos.map(({ nombre, _count }) => ({
         nombre,
         empleados: _count.empleados,
   }));

   return recuentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué prisma.empleado.groupBy({ by: ['idDepartamento'] }) NO incluiría a Proyectos ni a Publicidad (0 empleados), mientras que prisma.departamento.findMany({ select: { nombre: true, _count: { select: { empleados: true } } } }) sí los incluye con 0?
     - *Resumen de la respuesta / aprendizaje:*
       - prisma.empleado.groupBy({ by: ['idDepartamento'] }) parte de la tabla empleado y agrupa solo las filas existentes. Proyectos (6) y Publicidad (7) no aparecen porque ningún empleado tiene idDepartamento: 6 ni 7; no hay fila que generar.
       - Con el seed, groupBy devolvería grupos para los departamentos 1 a 5 y también para idDepartamento: null (Jorge y Eva, 2 empleados), pero no para 6 ni 7.
       - SQL conceptual:
       - SELECT id_departamento, COUNT(*)
       - FROM empleado
       - GROUP BY id_departamento;
       - PostgreSQL solo crea grupos a partir de valores presentes en empleado.
       - En cambio, prisma.departamento.findMany({ select: { nombre: true, _count: { select: { empleados: true } } } }) parte de la tabla departamento; cada departamento recibe su recuento relacionado aunque sea 0. Equivale a:
       - SELECT d.nombre,
       - (SELECT COUNT(*) FROM empleado e WHERE e.id_departamento = d.id) AS empleados
       - FROM departamento d;
       - o a un LEFT JOIN contando e.id:
       - SELECT d.nombre, COUNT(e.id)
       - FROM departamento d
       - LEFT JOIN empleado e ON e.id_departamento = d.id
       - GROUP BY d.id, d.nombre;
       - Por eso el _count de relación incluye Proyectos y Publicidad con 0, mientras que groupBy sobre Empleado no los produce. Si se usara groupBy, habría que completar los ausentes con una segunda consulta o usar departamento.findMany con _count, que es directamente la opción adecuada para este ejercicio.
   - **Prompt adicional 2:**
     > ¿Cuál es el equivalente SQL de usar _count de la relación desde Departamento (LEFT JOIN + GROUP BY d.id)?
     - *Resumen de la respuesta / aprendizaje:*
       - El _count de la relación empleados desde Departamento equivale conceptualmente a:
       - SELECT d.nombre, COUNT(e.id) AS empleados
       - FROM departamento d
       - LEFT JOIN empleado e
       - ON e.id_departamento = d.id
       - GROUP BY d.id, d.nombre
       - ORDER BY d.id ASC; -- opcional
       - LEFT JOIN conserva todos los departamentos, aunque no tengan empleados.
       - COUNT(e.id) cuenta solo empleados reales: si no hay coincidencia, e.id es NULL y el resultado es 0.
       - COUNT(*) sería incorrecto con LEFT JOIN, porque contaría la fila nula de e y daría 1 en los departamentos vacíos.
       - GROUP BY d.id agrupa por departamento; en PostgreSQL se puede seleccionar d.nombre porque depende funcionalmente de la clave primaria d.id, aunque incluirlo explícitamente es más portable.
       - Los empleados con id_departamento = NULL (Jorge Salas y Eva Marín) no coinciden con ningún d.id y no suman en ningún grupo.
       - Alternativa equivalente más directa que suele usar Prisma: subconsulta correlacionada:
       - SELECT d.nombre,
       - (SELECT COUNT(*)
       - FROM empleado e
       - WHERE e.id_departamento = d.id) AS empleados
       - FROM departamento d;
       - Si el _count llevara filtro, el LEFT JOIN se combinaría con agregación condicional (COUNT(e.id) FILTER (WHERE ...)) o con la condición de filtro dentro del ON, según el caso.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-48.png)
7. **Justificación técnica personal**
   - Usa `prisma.departamento.findMany` con `select: { nombre: true, _count: { select: { empleados: true } } }` sin filtro `where` y aplana el resultado con `.map()`. Al partir de `Departamento`, aparecen los 7 departamentos, incluidos Proyectos y Publicidad con `_count.empleados = 0` (equivalente a `LEFT JOIN` + `COUNT(e.id)`). Aprendí por qué `groupBy` sobre `Empleado` perdería los departamentos vacíos.

---

### Ejercicio 50: Muestra el recuento de empleados de cada departamento con presupuesto superior a 200 000 €

1. **Pregunta**
   - **Número:** 50
   - **Enunciado:** Muestra el recuento de empleados de cada departamento con presupuesto superior a 200 000 €.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 50: "Muestra el recuento de empleados de cada departamento con presupuesto superior a 200 000 €". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const departamentos = await prisma.departamento.findMany({
       where: {
         presupuesto: { gt: 200000 },
       },
       select: {
         nombre: true,
         _count: {
           select: { empleados: true },
         },
       },
       orderBy: { id: 'asc' },
   });

   const recuentos: { nombre: string; empleados: number }[] =
   departamentos.map(({ nombre, _count }) => ({
         nombre,
         empleados: _count.empleados,
   }));

   return recuentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo se combina where: { presupuesto: { gt: 200000 } } con _count: { select: { empleados: true } } en prisma.departamento.findMany?
     - *Resumen de la respuesta / aprendizaje:*
       - Ambos se combinan como propiedades de la misma llamada a findMany:
       - const departamentos = await prisma.departamento.findMany({
       - where: { presupuesto: { gt: 200000 } },
       - select: {
       - nombre: true,
       - _count: { select: { empleados: true } },
       - },
       - });
       - where filtra las filas de Departamento: solo pasan los que tienen presupuesto > 200000.
       - select define qué devolver de esos departamentos ya filtrados: nombre y el recuento _count.empleados.
       - El _count cuenta todos los empleados relacionados de cada departamento seleccionado; no se filtra por campos del empleado ni se mezcla con el where de presupuesto.
       - Si un departamento cumple presupuesto > 200000 pero no tiene empleados, aparece igualmente con empleados: 0.
       - Equivale conceptualmente a aplicar WHERE d.presupuesto > 200000 y calcular por cada departamento su COUNT de empleados relacionados; Prisma lo resuelve en una sola consulta.
       - Luego .map(({ nombre, _count }) => ({ nombre, empleados: _count.empleados })) aplana el resultado al tipo { nombre: string; empleados: number }[].
   - **Prompt adicional 2:**
     > ¿Qué diferencia hay en SQL entre filtrar por presupuesto > 200000 en el WHERE antes de agrupar frente a filtrarlo en HAVING después de agrupar?
     - *Resumen de la respuesta / aprendizaje:*
       - WHERE d.presupuesto > 200000: filtra filas de departamento antes de agrupar y contar. Solo los departamentos con presupuesto superior entran en el JOIN/agregación, por lo que hay menos filas que procesar.
       - HAVING d.presupuesto > 200000: agrupa y cuenta primero todos los departamentos y después descarta los grupos cuyo presupuesto no supera el umbral. El resultado final suele ser el mismo, pero hace más trabajo.
       - En SQL, HAVING está pensado para filtrar resultados agregados, como:
       - HAVING COUNT(e.id) > 2
       - Una condición sobre una columna no agregada como presupuesto debe ir preferiblemente en WHERE.
       - Para usar presupuesto en HAVING habría que incluirlo en GROUP BY o depender de una dependencia funcional (en PostgreSQL, al agrupar por d.id, se admite d.presupuesto por ser clave primaria); en SQL más estricto puede dar error si no está agrupado.
       - Rendimiento: WHERE permite reducir filas temprano y aprovechar índices sobre presupuesto; HAVING obliga a formar todos los grupos antes de filtrar.
       - Ejemplo con WHERE:
       - SELECT d.nombre, COUNT(e.id) AS empleados
       - FROM departamento d
       - LEFT JOIN empleado e ON e.id_departamento = d.id
       - WHERE d.presupuesto > 200000
       - GROUP BY d.id, d.nombre;
       - Regla práctica: condiciones sobre campos normales → WHERE; condiciones sobre agregados (COUNT, SUM, AVG, etc.) → HAVING.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-49.png)
7. **Justificación técnica personal**
   - Combina `where: { presupuesto: { gt: 200000 } }` con `select: { nombre: true, _count: { select: { empleados: true } } }` en `prisma.departamento.findMany` y aplana con `.map()`. Devuelve Recursos Humanos e I+D con 2 empleados cada uno, filtrando antes de contar. Aprendí a combinar filtros escalares con `_count` de relaciones.

## Bloque E · Consultas en varios pasos y filtros de existencia (Ejercicios 51–57)

### Ejercicio 51: Consulta primero el id de Sistemas y después sus empleados, sin incluir la relación en la consulta final

1. **Pregunta**
   - **Número:** 51
   - **Enunciado:** Consulta primero el id de Sistemas y después sus empleados, sin incluir la relación en la consulta final.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 51: "Consulta primero el id de Sistemas y después sus empleados, sin incluir la relación en la consulta final". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const sistemas = await prisma.departamento.findFirst({
       where: { nombre: 'Sistemas' },
       select: { id: true },
   });

   if (!sistemas) return [];

   const empleados: Empleado[] = await prisma.empleado.findMany({
       where: { idDepartamento: sistemas.id },
       orderBy: { id: 'asc' },
   });

   return empleados;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué diferencia hay entre resolver esto en dos pasos (findFirst para obtener el id de Sistemas + findMany por idDepartamento) frente a hacerlo en un solo paso con where: { departamento: { nombre: 'Sistemas' } }?
     - *Resumen de la respuesta / aprendizaje:*
       - En dos pasos (departamento.findFirst para obtener id + empleado.findMany por idDepartamento):
       - Ejecuta dos consultas independientes a la base; hay que comprobar si la primera devolvió null y reutilizar el id.
       - La segunda filtra directamente por la clave foránea entera, que suele estar indexada.
       - findFirst devuelve solo el primer departamento llamado Sistemas; si existieran varios con ese nombre, solo se consultarían los empleados de ese primero.
       - Entre ambas consultas podría cambiar el estado de los datos (no es una única instantánea).
       - Es útil si el ID se necesita aparte, se reutiliza para varias consultas o el ejercicio exige resolverlo como paso previo.
       - En un solo paso con filtro relacional:
       - prisma.empleado.findMany({
       - where: { departamento: { nombre: 'Sistemas' } },
       - })
       - Ejecuta una sola consulta y Prisma la resuelve con JOIN/EXISTS o IN sobre departamento.
       - Es más declarativa y concisa; no hace falta manejar null explícitamente: si no existe el departamento, devuelve [].
       - Lee una única instantánea coherente de los datos.
       - Si existieran varios departamentos con nombre: 'Sistemas', incluiría los empleados de todos ellos, no solo del primero.
       - El resultado tiene la misma forma Empleado[], sin incluir la relación en el resultado.
       - Conclusión: el filtro relacional en un paso es más sencillo y normalmente preferible para obtener directamente los empleados de un nombre de departamento; el enfoque en dos pasos es el que pide el ejercicio 51 y tiene sentido cuando quieres obtener primero el ID, reutilizarlo o quedarte con un único departamento concreto.
   - **Prompt adicional 2:**
     > ¿Qué pasa si el departamento 'Sistemas' no existiera (findFirst devuelve null) y cómo debe manejarse ese caso antes de la segunda consulta?
     - *Resumen de la respuesta / aprendizaje:*
       - Si no existe ningún departamento con nombre: 'Sistemas', findFirst devuelve null.
       - No se puede acceder a sistemas.id directamente: TypeScript lo marca como posible null y en ejecución fallaría si se forzara.
       - Hay que comprobar el resultado antes de lanzar la segunda consulta:
       - const sistemas = await prisma.departamento.findFirst({
       - where: { nombre: 'Sistemas' },
       - select: { id: true },
       - });
       - if (!sistemas) return [];
       - return prisma.empleado.findMany({
       - where: { idDepartamento: sistemas.id },
       - });
       - Tras el if (!sistemas) return [], TypeScript estrecha el tipo a { id: number }, por lo que sistemas.id es seguro.
       - Se devuelve [], coherente con el tipo Empleado[]; no se ejecuta la segunda consulta innecesariamente.
       - En SQL conceptual, la primera consulta devolvería 0 filas y no habría ID que usar; una versión con subconsulta tampoco devolvería empleados.
       - findFirstOrThrow lanzaría un error en lugar de devolver null, pero para este ejercicio se prefiere el manejo controlado devolviendo un array vacío.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-50.png)
7. **Justificación técnica personal**
   - Realiza primero `prisma.departamento.findFirst({ where: { nombre: 'Sistemas' }, select: { id: true } })`, comprueba que no sea `null` y después ejecuta `prisma.empleado.findMany({ where: { idDepartamento: sistemas.id } })` sin `include`. Equivale a una subconsulta escalar en SQL (`WHERE id_departamento = (SELECT id FROM departamento WHERE nombre = 'Sistemas')`). Aprendí a encadenar consultas en varios pasos protegiendo el caso nulo.

---

### Ejercicio 52: Calcula el presupuesto máximo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan

1. **Pregunta**
   - **Número:** 52
   - **Enunciado:** Calcula el presupuesto máximo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 52: "Calcula el presupuesto máximo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   const { _max } = await prisma.departamento.aggregate({
       _max: { presupuesto: true },
   });

   if (_max.presupuesto === null) return [];

   const departamentos: Departamento[] = await prisma.departamento.findMany({
       where: { presupuesto: _max.presupuesto },
       orderBy: { id: 'asc' },
   });

   return departamentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué este patrón (aggregate _max + findMany) equivale a una subconsulta con = (SELECT MAX(presupuesto) ...) en SQL?
     - *Resumen de la respuesta / aprendizaje:*
       - aggregate({ _max: { presupuesto: true } }) devuelve un único valor escalar: MAX(presupuesto).
       - La segunda consulta findMany({ where: { presupuesto: _max.presupuesto } }) filtra por igualdad con ese valor, que es exactamente lo que hace:
       - WHERE presupuesto = (SELECT MAX(presupuesto) FROM departamento)
       - La subconsulta escalar devuelve un solo valor y la igualdad incluye todos los departamentos empatados en el máximo, igual que findMany sin take.
       - Caso tabla vacía:
       - MAX(presupuesto) devuelve NULL y _max.presupuesto es null.
       - El guard if (_max.presupuesto === null) return [] devuelve [].
       - En SQL, presupuesto = NULL evalúa como UNKNOWN y no devuelve filas, por lo que el resultado también es vacío.
       - Matiz: Prisma ejecuta dos sentencias separadas, mientras que la subconsulta SQL se evalúa dentro de una sola sentencia sobre una misma instantánea; en este ejercicio de lectura el resultado es equivalente, pero con escrituras concurrentes podría variar ligeramente entre ambas consultas.
       - En Prisma sin SQL crudo no se puede incrustar esa subconsulta en where, de ahí el patrón en dos pasos aggregate + findMany.
   - **Prompt adicional 2:**
     > ¿Qué ventaja tiene frente a ordenar descendente y usar take: 1 si hubiera varios departamentos empatados en el presupuesto máximo?
     - *Resumen de la respuesta / aprendizaje:*
       - orderBy: { presupuesto: 'desc' }, take: 1 devuelve un solo departamento; si dos o más empatan en 375000, solo aparece uno y los demás se pierden. Añadir un desempate por id solo hace determinista cuál se devuelve, no incluye a los demás.
       - aggregate({ _max }) + findMany({ where: { presupuesto: maximo } }) obtiene primero el valor máximo y después recupera todos los departamentos que lo alcanzan, sin importar cuántos empaten.
       - El patrón con aggregate expresa directamente «todos los que tienen el presupuesto máximo»; no depende del orden ni de cuántas filas haya que cortar.
       - Desventaja: ejecuta dos consultas, mientras que orderBy + take: 1 resuelve en una; además puede aprovechar un índice sobre presupuesto.
       - Si se necesitara exactamente uno de los departamentos con el máximo, orderBy: [{ presupuesto: 'desc' }, { id: 'asc' }], take: 1 sería más directo y eficiente.
       - Como el ejercicio pide todos los que lo alcanzan, incluyendo empates, el patrón aggregate + findMany es la opción correcta. Con orderBy habría que quitar take y filtrar después en JavaScript por el primer valor máximo, lo que implica traer más filas.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-51.png)
7. **Justificación técnica personal**
   - Obtiene el valor máximo con `aggregate({ _max: { presupuesto: true } })` y, si no es `null`, recupera todos los departamentos con `findMany({ where: { presupuesto: max } })` (devolviendo I+D). A diferencia de `take: 1`, este enfoque en dos pasos devuelve todos los posibles empates. Aprendí a traducir subconsultas de comparación contra agregados a Prisma.

---

### Ejercicio 53: Repite el ejercicio anterior para el presupuesto mínimo

1. **Pregunta**
   - **Número:** 53
   - **Enunciado:** Repite el ejercicio anterior para el presupuesto mínimo.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 53: "Repite el ejercicio anterior para el presupuesto mínimo". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   // 1.º Calcular el presupuesto mínimo con una agregación
   const { _min } = await prisma.departamento.aggregate({
       _min: { presupuesto: true },
   });

   // 2.º Recuperar todos los departamentos que alcanzan ese mínimo (incluye empates)
   const minimo = _min.presupuesto;
   const departamentos: Departamento[] = minimo === null
   ? []
   : await prisma.departamento.findMany({
       where: { presupuesto: minimo },
       orderBy: { id: 'asc' },
   });

   return departamentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cómo se comprueba con los datos de prueba (Proyectos y Publicidad a 0 €) que este patrón en dos pasos sí devuelve empates?
     - *Resumen de la respuesta / aprendizaje:*
       - 1. aggregate({ _min: { presupuesto: true } }) devuelve { _min: { presupuesto: 0 } }.
       - 2. findMany({ where: { presupuesto: 0 } }) devuelve dos filas, no una:
       - id: 6, nombre: 'Proyectos', presupuesto: 0, gastos: 0
       - id: 7, nombre: 'Publicidad', presupuesto: 0, gastos: 1000
       - Por tanto, se comprueba que el patrón en dos pasos conserva los empates: el resultado tiene longitud 2 e incluye tanto a Proyectos como a Publicidad. En cambio, orderBy: { presupuesto: 'asc' }, take: 1 solo devolvería uno de los dos.
   - **Prompt adicional 2:**
     > ¿Se podría hacer una única consulta previa usando aggregate({ _min: { presupuesto: true }, _max: { presupuesto: true } }) si se quisieran ambos extremos a la vez?
     - *Resumen de la respuesta / aprendizaje:*
       - Sí. Una sola consulta previa puede obtener ambos extremos:
       - const { _min, _max } = await prisma.departamento.aggregate({
       - _min: { presupuesto: true },
       - _max: { presupuesto: true },
       - });
       - Devuelve _min.presupuesto = 0 y _max.presupuesto = 375000. Después puedes recuperar los departamentos de ambos extremos con dos findMany (uno por extremo) o con uno solo usando where: { OR: [{ presupuesto: _min.presupuesto }, { presupuesto: _max.presupuesto }] }. Conviene comprobar que ninguno sea null si la tabla puede estar vacía. aggregate solo calcula los valores; no devuelve los departamentos ni sus empates.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-52.png)
7. **Justificación técnica personal**
   - Repite el patrón usando `_min: { presupuesto: true }` en `aggregate` y pasando el mínimo (`0`) a `findMany({ where: { presupuesto: min } })`, recuperando tanto Proyectos como Publicidad. Demuestra en la práctica que la igualdad sobre el mínimo obtenido captura todos los empates. Aprendí a reutilizar el mismo patrón de subconsulta para extremos mínimos.

---

### Ejercicio 54: Obtén los departamentos con presupuesto superior a la media de todos ellos

1. **Pregunta**
   - **Número:** 54
   - **Enunciado:** Obtén los departamentos con presupuesto superior a la media de todos ellos.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 54: "Obtén los departamentos con presupuesto superior a la media de todos ellos". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   // 1.º Calcular la media de presupuesto de todos los departamentos
   const { _avg } = await prisma.departamento.aggregate({
       _avg: { presupuesto: true },
   });

   // 2.º Recuperar los departamentos cuyo presupuesto supera estrictamente la media
   const media = _avg.presupuesto;
   const departamentos: Departamento[] = media === null
   ? []
   : await prisma.departamento.findMany({
       where: { presupuesto: { gt: media } },
       orderBy: { id: 'asc' },
   });

   return departamentos;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Cuál es el valor de la media con los datos de prueba (~147 857,14 €) y qué departamentos la superan?
     - *Resumen de la respuesta / aprendizaje:*
       - La media es 1 035 000 / 7 ≈ 147 857,14 €.
       - La superan 3 departamentos:
       - Sistemas: 150 000 €
       - Recursos Humanos: 280 000 €
       - I+D: 375 000 €
       - El resto queda por debajo: Desarrollo (120 000), Contabilidad (110 000), Proyectos (0) y Publicidad (0). Ninguno coincide exactamente con la media, por lo que gt y gte darían el mismo resultado con estos datos.
   - **Prompt adicional 2:**
     > ¿Por qué Prisma necesita dos pasos (aggregate _avg + findMany con gt) en lugar de permitir WHERE presupuesto > (SELECT AVG(presupuesto) FROM departamento) en una sola llamada?
     - *Resumen de la respuesta / aprendizaje:*
       - Porque Prisma Client no expone SQL arbitrario dentro de where: sus filtros solo aceptan valores literales, operadores (gt, lt, in, etc.) o referencias a columnas del propio modelo, pero no subconsultas ni expresiones con funciones de agregación como (SELECT AVG(presupuesto) FROM departamento).
       - Además, aggregate es una operación independiente que devuelve una promesa con el valor calculado; no se puede incrustar como expresión dentro de findMany. Por eso se resuelve en dos pasos: obtener la media con aggregate({ _avg: ... }) y usarla como parámetro en where: { presupuesto: { gt: media } }.
       - La alternativa sería $queryRaw, pero la actividad prohíbe SQL crudo. La contrapartida del patrón son dos viajes a la base de datos y la posibilidad de que los datos cambien entre ambas consultas.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-53.png)
7. **Justificación técnica personal**
   - Calcula la media con `aggregate({ _avg: { presupuesto: true } })` (~147 857,14 €) y, si no es `null`, filtra con `findMany({ where: { presupuesto: { gt: media } } })`, devolviendo Sistemas, Recursos Humanos e I+D. Equivale a `WHERE presupuesto > (SELECT AVG(presupuesto) FROM departamento)`. Aprendí a usar agregados medios como umbral dinámico en una segunda consulta.

---

### Ejercicio 55: Extrae los ids de departamento asignados a empleados (sin nulos ni duplicados). Usa in para obtener esos departamentos y notIn para obtener los restantes

1. **Pregunta**
   - **Número:** 55
   - **Enunciado:** Extrae los ids de departamento asignados a empleados (sin nulos ni duplicados). Usa in para obtener esos departamentos y notIn para obtener los restantes.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 55: "Extrae los ids de departamento asignados a empleados (sin nulos ni duplicados). Usa in para obtener esos departamentos y notIn para obtener los restantes". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   // 1.º Obtener los ids de departamento asignados a empleados, sin nulos ni duplicados
   const filas = await prisma.empleado.findMany({
       where: { idDepartamento: { not: null } },
       select: { idDepartamento: true },
       distinct: ['idDepartamento'],
   });

   const ids = filas
   .map(({ idDepartamento }) => idDepartamento)
   .filter((id): id is number => id !== null);

   // 2.º Obtener departamentos con y sin personal mediante in / notIn
   const conPersonal = await prisma.departamento.findMany({
       where: { id: { in: ids } },
       orderBy: { id: 'asc' },
   });

   const sinPersonal = await prisma.departamento.findMany({
       where: { id: { notIn: ids } },
       orderBy: { id: 'asc' },
   });

   const porPersonal: { conPersonal: Departamento[]; sinPersonal: Departamento[] } = {
     conPersonal,
     sinPersonal,
   };

   return porPersonal;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué es imprescindible excluir los null antes de pasar los IDs a notIn (y qué pasaría en SQL con NOT IN (1, 2, ..., NULL))?
     - *Resumen de la respuesta / aprendizaje:*
       - Porque idDepartamento es opcional (Int?) y los empleados sin departamento devuelven null. Si ese null se colara en la lista, en SQL:
       - id NOT IN (1, 2, 3, NULL)
       - se evalúa como:
       - id <> 1 AND id <> 2 AND id <> 3 AND id <> NULL
       - Y id <> NULL no es true ni false, sino UNKNOWN (lógica de tres valores). Por eso, aunque un departamento no esté en los ids, la condición nunca resulta TRUE y sinPersonal quedaría vacío.
       - En resumen: hay que filtrar where: { idDepartamento: { not: null } } antes de deduplicar y construir ids, para que notIn reciba solo números y devuelva correctamente los departamentos sin empleados. La alternativa conceptual en SQL sería usar NOT EXISTS o un LEFT JOIN ... IS NULL, que no sufren ese problema.
   - **Prompt adicional 2:**
     > ¿Cómo se estrecha el tipo en TypeScript de (number | null)[] a number[] al filtrar los nulos?
     - *Resumen de la respuesta / aprendizaje:*
       - Con un predicado de tipo en filter:
       - const ids = filas
       - .map(({ idDepartamento }) => idDepartamento) // (number | null)[]
       - .filter((id): id is number => id !== null);   // number[]
       - La anotación id is number le indica a TypeScript que, cuando el filtro devuelve true, id es un number y no null. Así el array resultante se estrecha de (number | null)[] a number[].
       - Sin ese predicado, un .filter(id => id !== null) suele seguir infiriendo (number | null)[] en tipos antiguos o en expresiones no reconocidas, y .filter(Boolean) directamente no estrecha el tipo.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-54.png)
7. **Justificación técnica personal**
   - Extrae los `idDepartamento` distintos excluyendo `null` (`where: { idDepartamento: { not: null } }`, `distinct: ['idDepartamento']`), los mapea a `number[]` y lanza dos `findMany` sobre `Departamento`: uno con `id: { in: ids }` (los 5 con empleados) y otro con `id: { notIn: ids }` (Proyectos y Publicidad). Excluir `null` es clave porque `NOT IN` con `NULL` en SQL devolvería cero filas. Aprendí la trampa de `NULL` con `NOT IN` y cómo evitarla.

---

### Ejercicio 56: Resuelve la consulta de departamentos con y sin empleados de nuevo, utilizando some y none, sin consultar primero los ids

1. **Pregunta**
   - **Número:** 56
   - **Enunciado:** Resuelve la consulta de departamentos con y sin empleados de nuevo, utilizando some y none, sin consultar primero los ids.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 56: "Resuelve la consulta de departamentos con y sin empleados de nuevo, utilizando some y none, sin consultar primero los ids". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   // Departamentos que tienen al menos un empleado
   const conPersonal = await prisma.departamento.findMany({
       where: { empleados: { some: {} } },
       orderBy: { id: 'asc' },
   });

   // Departamentos que no tienen ningún empleado
   const sinPersonal = await prisma.departamento.findMany({
       where: { empleados: { none: {} } },
       orderBy: { id: 'asc' },
   });

   const porPersonal: { conPersonal: Departamento[]; sinPersonal: Departamento[] } = {
     conPersonal,
     sinPersonal,
   };

   return porPersonal;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Qué ventajas tiene usar empleados: { some: {} } y empleados: { none: {} } frente al enfoque del ejercicio 55 (extraer IDs + in / notIn)?
     - *Resumen de la respuesta / aprendizaje:*
       - Ventajas principales de some / none frente a extraer IDs + in / notIn:
       - Menos consultas y viajes a la base de datos: solo 2 consultas (findMany con some y none) frente a las 3 del ejercicio 55 (leer ids de empleados + in + notIn).
       - Más declarativo: expresa directamente «tiene empleados» / «no tiene empleados» sobre la relación, sin pasos intermedios en JavaScript.
       - Sin materializar IDs ni recorrerlos en memoria: no hay array intermedio, map, distinct, ni que estrechar tipos de (number | null)[] a number[].
       - Evita el problema de NULL en NOT IN: none se traduce a NOT EXISTS, inmune a la lógica de tres valores con nulos.
       - Evita casos límite de listas vacías: no hay que decidir qué hacer con notIn: [].
       - Aprovecha la relación e índices de clave foránea (id_departamento) mediante EXISTS / NOT EXISTS, que el planificador de PostgreSQL suele optimizar bien.
       - Código más corto y legible, con menos oportunidades de error.
       - Como contrapartida, siguen siendo dos consultas separadas, por lo que no garantizan una instantánea consistente si los datos cambian entre ambas; y si se necesitaran los IDs para otra cosa, el enfoque del ejercicio 55 sería más reutilizable.
   - **Prompt adicional 2:**
     > ¿Cómo traduce PostgreSQL EXISTS / NOT EXISTS frente a IN / NOT IN cuando existen valores NULL en la clave foránea?
     - *Resumen de la respuesta / aprendizaje:*
       - EXISTS / NOT EXISTS se traducen conceptualmente a:
       - WHERE EXISTS (
       - SELECT 1 FROM empleado e WHERE e.id_departamento = d.id
       - )
       - La comparación e.id_departamento = d.id con un NULL nunca es verdadera, pero EXISTS solo comprueba si hay alguna fila que cumpla la condición. Las filas con clave foránea NULL simplemente no coinciden con ningún departamento y no afectan al resultado. NOT EXISTS devuelve los departamentos sin ninguna coincidencia, incluidos todos los que solo tienen empleados con id_departamento NULL asociados a otros.
       - En cambio, con IN / NOT IN sobre una subconsulta:
       - WHERE d.id NOT IN (SELECT id_departamento FROM empleado)
       - si esa subconsulta devuelve aunque sea un NULL, la expresión se vuelve UNKNOWN para todos los valores y NOT IN no devuelve ninguna fila. IN sí encuentra los valores que coinciden, pero NOT IN queda envenenado por el NULL.
       - Por eso NOT EXISTS (y none en Prisma) es más seguro que NOT IN cuando la clave foránea es opcional; con NOT IN habría que añadir WHERE id_departamento IS NOT NULL en la subconsulta.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-55.png)
7. **Justificación técnica personal**
   - Sustituye la extracción previa de IDs por filtros relacionales directos: `where: { empleados: { some: {} } }` para los departamentos con personal y `where: { empleados: { none: {} } }` para los vacíos. Es más limpio, evita una consulta intermedia y no sufre el problema de `NULL` en `NOT IN` porque equivale a `EXISTS` / `NOT EXISTS`. Aprendí por qué `some`/`none` son preferibles a `in`/`notIn` con subconsultas manuales.

---

### Ejercicio 57: Encuentra los departamentos cuyo presupuesto sea mayor que el de algún otro departamento y los que tengan un presupuesto mayor o igual que todos los demás. Resuélvelo en varios pasos

1. **Pregunta**
   - **Número:** 57
   - **Enunciado:** Encuentra los departamentos cuyo presupuesto sea mayor que el de algún otro departamento y los que tengan un presupuesto mayor o igual que todos los demás. Resuélvelo en varios pasos.
2. **Modelo utilizado**
   - DeepSeek V4.1 Flash 1214 Free
3. **Prompt inicial**
   ```text
   Analiza el modelo definido en prisma/schema.prisma y propón una consulta usando Prisma Client (sin SQL crudo) para el ejercicio 57: "Encuentra los departamentos cuyo presupuesto sea mayor que el de algún otro departamento y los que tengan un presupuesto mayor o igual que todos los demás. Resuélvelo en varios pasos". Explica qué operación de Prisma utilizas, su equivalencia conceptual en SQL y la estructura exacta del resultado.
   ```
4. **Solución definitiva**
   ```typescript
   // 1.º Obtener en una sola agregación el presupuesto mínimo y el máximo
   const { _min, _max } = await prisma.departamento.aggregate({
       _min: { presupuesto: true },
       _max: { presupuesto: true },
   });

   const minimo = _min.presupuesto;
   const maximo = _max.presupuesto;

   // "Mayor que el de algún otro" ⇔ presupuesto > MIN(presupuesto)
   const mayorQueAlgunOtro: Departamento[] = minimo === null
   ? []
   : await prisma.departamento.findMany({
       where: { presupuesto: { gt: minimo } },
       orderBy: { id: 'asc' },
   });

   // "Mayor o igual que todos los demás" ⇔ presupuesto >= MAX(presupuesto)
   const mayorOIgualQueTodos: Departamento[] = maximo === null
   ? []
   : await prisma.departamento.findMany({
       where: { presupuesto: { gte: maximo } },
       orderBy: { id: 'asc' },
   });

   const comparacion: {
     mayorQueAlgunOtro: Departamento[];
     mayorOIgualQueTodos: Departamento[];
   } = {
     mayorQueAlgunOtro,
     mayorOIgualQueTodos,
   };

   return comparacion;
   ```
5. **Proceso de investigación**
   - **Prompt adicional 1:**
     > ¿Por qué "mayor que algún otro departamento" (ANY en SQL) equivale matemáticamente a ser mayor que el presupuesto mínimo (gt: min), y "mayor o igual que todos los demás" (ALL en SQL) equivale a ser mayor o igual que el presupuesto máximo (gte: max)?
     - *Resumen de la respuesta / aprendizaje:*
       - Porque comparar con todos los valores de un conjunto depende solo de su extremo:
       - x > ANY(S) significa «existe algún y ∈ S tal que x > y». Eso ocurre exactamente cuando x supera al menor valor de S, es decir, x > MIN(S). Si x es el mínimo (aunque haya empate), no existe ningún y estrictamente menor; si x > MIN(S), basta tomar el departamento que tiene el mínimo como ese «algún otro».
       - x >= ALL(S) significa «para todo y ∈ S, se cumple x >= y». Eso equivale a que x no sea superado por ningún valor, es decir, x >= MAX(S). Si hay empate en el máximo, todos los empatados cumplen >= ALL.
       - En resumen:
       - x > ANY(S)   ⇔   x > MIN(S)
       - x >= ALL(S)  ⇔   x >= MAX(S)
       - Con presupuesto no nulo, no aparecen los problemas de UNKNOWN de ANY / ALL con NULL; si la tabla estuviera vacía, MIN y MAX son NULL y el patrón devuelve arrays vacíos mediante la comprobación previa.
   - **Prompt adicional 2:**
     > ¿Por qué Prisma no tiene operadores equivalentes a ANY o ALL de SQL y qué pasa con los departamentos empatados en el mínimo (0 €) o en el máximo (375 000 €)?
     - *Resumen de la respuesta / aprendizaje:*
       - Prisma Client no incluye ANY / ALL porque su API where es declarativa y tipada a nivel de modelo: admite comparaciones escalares, operadores de lista (in, notIn), filtros de relación (some, every, none) y referencias a otras columnas, pero no subconsultas ni expresiones SQL cuantificadas como > ANY (SELECT ...) o >= ALL (SELECT ...). Las agregaciones se obtienen con aggregate/groupBy en una operación aparte, y la alternativa sería $queryRaw, que aquí no se permite. Por eso se traducen con _min y _max.
       - Con los datos de prueba:
       - Mínimo 0 (Proyectos y Publicidad): presupuesto > 0 excluye a ambos. Aunque tienen el mismo presupuesto, ninguno tiene otro departamento estrictamente menor; gt no incluye empates en el mínimo.
       - Máximo 375 000 (I+D): presupuesto >= 375 000 incluye a I+D; si en el futuro dos departamentos empataran en el máximo, gte incluiría a todos los empatados.
       - En resumen: gt: min descarta todos los que están en el mínimo; gte: max conserva todos los que están en el máximo.
   - **Dudas resueltas / correcciones:** -
6. **Comprobación de la solución**
   ![alt text](image-56.png)
7. **Justificación técnica personal**
   - Calcula primero `_min` y `_max` del presupuesto en una sola llamada a `aggregate`: los departamentos con presupuesto mayor que alguno (`> ANY`) son los que cumplen `presupuesto: { gt: min }` (los 5 con presupuesto > 0 €), y los mayores o iguales que todos (`>= ALL`) son los que cumplen `presupuesto: { gte: max }` (I+D). Al no existir `ANY`/`ALL` en Prisma, reducirlos a `gt: min` y `gte: max` resuelve el problema de forma exacta y eficiente. Aprendí cómo equivalen `ANY` y `ALL` a comparaciones contra extremos.
