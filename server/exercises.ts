import { expectedResults } from './expected-results.ts';

interface Exercise {
  id: number;
  block: string;
  title: string;
  prompt: string;
  solution: string;
  hint?: string;
}

interface Block {
  key: string;
  title: string;
  hint: string;
  exercises: Exercise[];
}

type Entry = [title: string, prompt: string, solution: string, hint?: string];

let next = 1;
function block(key: string, title: string, hint: string, entries: Entry[]): Block {
  return {
    key, title, hint,
    exercises: entries.map(([title, prompt, solution, hint]) => ({ id: next++, block: key, title, prompt, solution, hint })),
  };
}

const emp = 'prisma.empleado';
const dep = 'prisma.departamento';
const order = `[{ apellido1: 'asc' }, { apellido2: 'asc' }, { nombre: 'asc' }]`;
const assigned = 'empleados: { some: {} }';
const empty = 'empleados: { none: {} }';
const outside = 'NOT: { presupuesto: { gte: 100000, lte: 200000 } }';
const identity = 'select: { nombre: true, apellido1: true, apellido2: true, nif: true }';
const balances = (query: string) => `const departamentos = await ${query};\nconst saldos = departamentos.map(({ id, nombre, presupuesto, gastos }) => ({\n  id, nombre, saldo: presupuesto - gastos\n}));`;

const top = (field: 'presupuesto' | 'gastos', size: number) => `const mayores = await ${dep}.findMany({\n  orderBy: [{ ${field}: 'desc' }, { id: 'asc' }], take: ${size}\n});\nconst menores = await ${dep}.findMany({\n  orderBy: [{ ${field}: 'asc' }, { id: 'asc' }], take: ${size}\n});\nreturn { mayores, menores };`;

const extreme = (kind: 'min' | 'max') => `const { _${kind} } = await ${dep}.aggregate({ _${kind}: { presupuesto: true } });\nif (_${kind}.presupuesto === null) return [];\nreturn ${dep}.findMany({ where: { presupuesto: _${kind}.presupuesto } });`;

const joinListing = (onlyUnmatched: boolean) => `const empleados = await ${emp}.findMany({\n  ${onlyUnmatched ? 'where: { idDepartamento: null },\n  ' : ''}include: { departamento: true }\n});\nconst vacios = await ${dep}.findMany({ where: { ${empty} } });\nreturn [\n  ...empleados.map(({ departamento, ...empleado }) => ({ empleado, departamento })),\n  ...vacios.map(departamento => ({ empleado: null, departamento }))\n].sort((a, b) => {\n  if (!a.departamento) return b.departamento ? 1 : a.empleado.id - b.empleado.id;\n  if (!b.departamento) return -1;\n  return a.departamento.nombre.localeCompare(b.departamento.nombre, 'es') ||\n    a.departamento.id - b.departamento.id ||\n    (a.empleado?.id ?? 0) - (b.empleado?.id ?? 0);\n});`;

const counts = (filter?: string) => `const departamentos = await ${dep}.findMany({\n  ${filter ? `where: { ${filter} },\n  ` : ''}select: { nombre: true, _count: { select: { empleados: true } } }\n});\nreturn departamentos.map(({ nombre, _count }) => ({ nombre, empleados: _count.empleados }));`;

export const blocks = [
  block('A', 'Una sola tabla', 'Prueba con findMany, select, distinct, where, orderBy, skip o take.', [
    ['Todos los empleados', 'Muestra todos los datos de los empleados de la empresa.', `${emp}.findMany()`, 'Para recuperar todos los registros no necesitas filtros ni seleccionar columnas.'],
    ['Nombre y apellidos', 'Obtén únicamente el nombre y los dos apellidos de cada empleado.', `${emp}.findMany({\n  select: { nombre: true, apellido1: true, apellido2: true }\n})`],
    ['Apellidos sin duplicados', 'Extrae los primeros apellidos sin duplicados.', `${emp}.findMany({ select: { apellido1: true }, distinct: ['apellido1'] })`],
    ['IDs de departamento únicos', 'Muestra los identificadores de departamento que aparecen en los empleados, sin repetición. Incluye null si existe.', `${emp}.findMany({ select: { idDepartamento: true }, distinct: ['idDepartamento'] })`],
    ['Nombre completo', 'Construye una columna de nombre completo, sin escribir «null» si falta un apellido.', `const empleados = await ${emp}.findMany({\n  select: { nombre: true, apellido1: true, apellido2: true }\n});\nreturn empleados.map(({ nombre, apellido1, apellido2 }) => ({\n  nombreCompleto: [nombre, apellido1, apellido2].filter(Boolean).join(' ')\n}));`],
    ['Mayúsculas y minúsculas', 'Presenta el nombre completo en mayúsculas y, en otra columna, en minúsculas.', `const empleados = await ${emp}.findMany({\n  select: { nombre: true, apellido1: true, apellido2: true }\n});\nreturn empleados.map(({ nombre, apellido1, apellido2 }) => {\n  const completo = [nombre, apellido1, apellido2].filter(Boolean).join(' ');\n  return { mayusculas: completo.toUpperCase(), minusculas: completo.toLowerCase() };\n});`],
    ['Partes del NIF', 'Separa cada NIF de prueba en su parte numérica y su letra final; conserva el identificador del empleado.', `const empleados = await ${emp}.findMany({ select: { id: true, nif: true } });\nreturn empleados.map(({ id, nif }) => ({ id, numero: nif.slice(0, -1), letra: nif.slice(-1) }));`],
    ['Saldo disponible', 'Calcula el saldo disponible de cada departamento: presupuesto menos gastos.', `${balances(`${dep}.findMany()`)}\nreturn saldos;`],
    ['Orden por saldo', 'Ordena los departamentos por saldo disponible, de menor a mayor.', `${balances(`${dep}.findMany()`)}\nreturn saldos.sort((a, b) => a.saldo - b.saldo);`],
    ['Orden alfabético', 'Ordena los nombres de departamentos de A a Z y después de Z a A.', `const select = { nombre: true };\nconst ascendente = await ${dep}.findMany({ select, orderBy: { nombre: 'asc' } });\nconst descendente = await ${dep}.findMany({ select, orderBy: { nombre: 'desc' } });\nreturn { ascendente, descendente };`],
    ['Empleados por apellidos', 'Ordena a los empleados por apellido1, apellido2 y nombre, de forma ascendente.', `${emp}.findMany({ orderBy: ${order} })`],
    ['Extremos de presupuesto', 'Selecciona los tres departamentos con mayor presupuesto y los tres con menor presupuesto.', top('presupuesto', 3)],
    ['Extremos de gasto', 'Selecciona los dos departamentos con mayor gasto y los dos con menor gasto.', top('gastos', 2)],
    ['Paginación', 'Ordenando por id, recupera cinco empleados desde la tercera posición incluida.', `${emp}.findMany({ orderBy: { id: 'asc' }, skip: 2, take: 5 })`],
    ['Presupuesto mínimo', 'Muestra los departamentos con presupuesto de al menos 150 000 €.', `${dep}.findMany({ where: { presupuesto: { gte: 150000 } } })`],
    ['Gastos inferiores a 5 000 €', 'Encuentra los departamentos que han gastado menos de 5 000 €.', `${dep}.findMany({ where: { gastos: { lt: 5000 } } })`],
    ['Presupuesto en un intervalo', 'Filtra departamentos cuyo presupuesto esté entre 100 000 y 200 000 €, incluidos los extremos.', `${dep}.findMany({ where: { presupuesto: { gte: 100000, lte: 200000 } } })`],
    ['Presupuesto fuera del intervalo', 'Muestra los departamentos cuyo presupuesto esté fuera del intervalo de 100 000 a 200 000 €.', `${dep}.findMany({ where: { ${outside} } })`],
    ['Presupuesto frente a gasto', 'Clasifica los departamentos en tres consultas: gastos superiores, inferiores o iguales al presupuesto.', `const presupuesto = ${dep}.fields.presupuesto;\nconst superiores = await ${dep}.findMany({ where: { gastos: { gt: presupuesto } } });\nconst inferiores = await ${dep}.findMany({ where: { gastos: { lt: presupuesto } } });\nconst iguales = await ${dep}.findMany({ where: { gastos: { equals: presupuesto } } });\nreturn { superiores, inferiores, iguales };`],
    ['Segundo apellido opcional', 'Obtén los empleados sin segundo apellido y, en otra consulta, los que sí lo tienen.', `const sinApellido = await ${emp}.findMany({ where: { apellido2: null } });\nconst conApellido = await ${emp}.findMany({ where: { apellido2: { not: null } } });\nreturn { sinApellido, conApellido };`],
    ['Segundo apellido López', 'Busca empleados con segundo apellido López.', `${emp}.findMany({ where: { apellido2: 'López' } })`],
    ['Segundo apellido Díaz o Moreno', 'Busca empleados con segundo apellido Díaz o Moreno.', `${emp}.findMany({ where: { apellido2: { in: ['Díaz', 'Moreno'] } } })`],
    ['Empleados del departamento 3', 'Muestra el nombre, apellidos y NIF de los empleados del departamento 3.', `${emp}.findMany({\n  where: { idDepartamento: 3 },\n  ${identity}\n})`],
    ['Empleados de varios departamentos', 'Muestra nombre, apellidos y NIF de los empleados de los departamentos 2, 4 y 5.', `${emp}.findMany({\n  where: { idDepartamento: { in: [2, 4, 5] } },\n  ${identity}\n})`],
  ]),
  block('B', 'Empleados con departamento', 'Prueba con include, select anidado, is, some u orderBy sobre relaciones.', [
    ['Empleados asignados', 'Obtén los empleados asignados a un departamento e incluye los datos de este.', `${emp}.findMany({ where: { idDepartamento: { not: null } }, include: { departamento: true } })`],
    ['Orden por departamento', 'Obtén los empleados con departamento, ordenados por nombre de departamento y después por apellidos y nombre.', `${emp}.findMany({\n  where: { idDepartamento: { not: null } },\n  include: { departamento: true },\n  orderBy: [{ departamento: { nombre: 'asc' } }, ...${order}]\n})`],
    ['Departamentos con personal', 'Lista id y nombre de los departamentos que tienen al menos un empleado.', `${dep}.findMany({ where: { ${assigned} }, select: { id: true, nombre: true } })`],
    ['Saldo con personal', 'Calcula el saldo disponible de los departamentos que tienen al menos un empleado.', `${balances(`${dep}.findMany({ where: { ${assigned} } })`)}\nreturn saldos;`],
    ['Departamento por NIF', 'Encuentra el nombre del departamento de la empleada con NIF 00000006F.', `const empleada = await ${emp}.findUnique({\n  where: { nif: '00000006F' },\n  select: { departamento: { select: { nombre: true } } }\n});\nreturn empleada?.departamento ?? null;`],
    ['Departamento de Pablo', 'Localiza el departamento de Pablo Ruiz Díaz utilizando su nombre y apellidos.', `const empleado = await ${emp}.findFirst({\n  where: { nombre: 'Pablo', apellido1: 'Ruiz', apellido2: 'Díaz' },\n  select: { departamento: true }\n});\nreturn empleado?.departamento ?? null;`],
    ['Empleados de I+D', 'Muestra los empleados de I+D ordenados por apellidos y nombre.', `${emp}.findMany({\n  where: { departamento: { is: { nombre: 'I+D' } } },\n  orderBy: ${order}\n})`],
    ['Sistemas, Contabilidad e I+D', 'Muestra los empleados de Sistemas, Contabilidad e I+D ordenados por apellidos y nombre.', `${emp}.findMany({\n  where: { departamento: { is: { nombre: { in: ['Sistemas', 'Contabilidad', 'I+D'] } } } },\n  orderBy: ${order}\n})`],
    ['Empleados por presupuesto', 'Encuentra los empleados de departamentos cuyo presupuesto quede fuera del intervalo de 100 000 a 200 000 €.', `${emp}.findMany({ where: { departamento: { is: { ${outside} } } } })`],
    ['Algún empleado sin segundo apellido', 'Obtén los departamentos donde al menos un empleado carece de segundo apellido, sin repetir departamentos.', `${dep}.findMany({ where: { empleados: { some: { apellido2: null } } } })`],
  ]),
  block('C', 'Relaciones opcionales', 'Usa include, null y none. Puedes combinar varias salidas en JavaScript.', [
    ['Todos con o sin departamento', 'Muestra todos los empleados con su departamento, aunque no estén asignados a ninguno.', `${emp}.findMany({ include: { departamento: true } })`],
    ['Empleados sin asignación', 'Encuentra los empleados pendientes de asignación.', `${emp}.findMany({ where: { idDepartamento: null } })`],
    ['Departamentos vacíos', 'Encuentra los departamentos que todavía no tienen personal.', `${dep}.findMany({ where: { ${empty} } })`],
    ['Listado conjunto', 'Muestra todos los empleados y departamentos en un listado conjunto. Conserva los empleados sin departamento y los departamentos sin empleados. Ordena por departamento, con los valores nulos al final.', joinListing(false)],
    ['Solo los casos sin relación', 'Muestra los empleados sin departamento y los departamentos vacíos en un mismo listado.', joinListing(true)],
  ]),
  block('D', 'Agregación y agrupación', 'Prueba con count, aggregate, _sum, _avg, _min, _max, groupBy o _count de relaciones.', [
    ['Presupuesto total', 'Calcula el presupuesto total de la empresa.', `${dep}.aggregate({ _sum: { presupuesto: true } })`],
    ['Presupuesto medio', 'Calcula el presupuesto medio por departamento.', `${dep}.aggregate({ _avg: { presupuesto: true } })`],
    ['Mínimo y máximo', 'Obtén el presupuesto mínimo y el máximo.', `${dep}.aggregate({ _min: { presupuesto: true }, _max: { presupuesto: true } })`],
    ['Departamentos con presupuesto mínimo', 'Muestra los departamentos que tienen el presupuesto mínimo, incluyendo empates.', extreme('min')],
    ['Departamentos con presupuesto máximo', 'Muestra los departamentos que tienen el presupuesto máximo, incluyendo empates.', extreme('max')],
    ['Total de empleados', 'Cuenta los empleados de toda la empresa.', `${emp}.count()`],
    ['Recuento con segundo apellido', 'Cuenta los empleados que tienen segundo apellido.', `${emp}.count({ where: { apellido2: { not: null } } })`],
    ['Recuento de departamentos con personal', 'Cuenta los empleados de cada departamento con personal; muestra nombre y número de empleados.', counts(assigned)],
    ['Más de dos empleados', 'Muestra únicamente los departamentos con más de dos empleados, junto con su recuento.', `const departamentos = await ${dep}.findMany({\n  select: { nombre: true, _count: { select: { empleados: true } } }\n});\nreturn departamentos.filter(d => d._count.empleados > 2)\n  .map(({ nombre, _count }) => ({ nombre, empleados: _count.empleados }));`],
    ['Recuento de todos los departamentos', 'Muestra el recuento de todos los departamentos, incluidos los que tienen cero empleados.', counts()],
    ['Recuento según presupuesto', 'Muestra el recuento de empleados de cada departamento con presupuesto superior a 200 000 €.', counts('presupuesto: { gt: 200000 }')],
  ]),
  block('E', 'Consultas en varios pasos', 'Usa el resultado de una primera consulta en la siguiente, o prueba con some y none.', [
    ['Empleados de Sistemas por ID', 'Consulta primero el id de Sistemas y después sus empleados, sin incluir la relación en la consulta final.', `const sistemas = await ${dep}.findFirst({ where: { nombre: 'Sistemas' }, select: { id: true } });\nif (!sistemas) return [];\nreturn ${emp}.findMany({ where: { idDepartamento: sistemas.id } });`],
    ['Presupuesto máximo en dos pasos', 'Calcula el presupuesto máximo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan.', extreme('max')],
    ['Presupuesto mínimo en dos pasos', 'Calcula el presupuesto mínimo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan.', extreme('min')],
    ['Presupuesto superior a la media', 'Obtén los departamentos con presupuesto superior a la media de todos ellos.', `const { _avg } = await ${dep}.aggregate({ _avg: { presupuesto: true } });\nif (_avg.presupuesto === null) return [];\nreturn ${dep}.findMany({ where: { presupuesto: { gt: _avg.presupuesto } } });`],
    ['Departamentos con y sin personal por IDs', 'Extrae los ids de departamento asignados a empleados (sin nulos ni duplicados). Usa in para obtener esos departamentos y notIn para obtener los restantes.', `const filas = await ${emp}.findMany({\n  where: { idDepartamento: { not: null } },\n  select: { idDepartamento: true }, distinct: ['idDepartamento']\n});\nconst ids = filas.map(fila => fila.idDepartamento);\nconst conPersonal = await ${dep}.findMany({ where: { id: { in: ids } } });\nconst sinPersonal = await ${dep}.findMany({ where: { id: { notIn: ids } } });\nreturn { conPersonal, sinPersonal };`],
    ['Departamentos con y sin personal por relación', 'Resuelve la consulta de departamentos con y sin empleados de nuevo, utilizando some y none, sin consultar primero los ids.', `const conPersonal = await ${dep}.findMany({ where: { ${assigned} } });\nconst sinPersonal = await ${dep}.findMany({ where: { ${empty} } });\nreturn { conPersonal, sinPersonal };`],
    ['Presupuesto frente a otros', 'Encuentra los departamentos cuyo presupuesto sea mayor que el de algún otro departamento y los que tengan un presupuesto mayor o igual que todos los demás. Resuélvelo en varios pasos.', `const { _min, _max } = await ${dep}.aggregate({\n  _min: { presupuesto: true }, _max: { presupuesto: true }\n});\nif (_min.presupuesto === null || _max.presupuesto === null) return { mayorQueAlgunOtro: [], mayorOIgualQueTodos: [] };\nconst mayorQueAlgunOtro = await ${dep}.findMany({ where: { presupuesto: { gt: _min.presupuesto } } });\nconst mayorOIgualQueTodos = await ${dep}.findMany({ where: { presupuesto: { gte: _max.presupuesto } } });\nreturn { mayorQueAlgunOtro, mayorOIgualQueTodos };`],
  ]),
];

export const exercises = blocks.flatMap(({ exercises }) => exercises);

export const publicCatalog = blocks.map(({ key, title, hint, exercises }) => ({
  key, title, hint,
  exercises: exercises.map(({ id, block, title, prompt, hint }) => ({
    id, block, title, prompt, hint, expected: expectedResults[id],
  })),
}));
