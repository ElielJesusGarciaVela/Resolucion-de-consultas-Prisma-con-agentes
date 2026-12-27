import { PrismaClient } from '@prisma/client';
import type { Departamento, Empleado } from '@prisma/client';

const prisma = new PrismaClient();

try {
  // Ejercicio 51: Consulta primero el id de Sistemas y después sus empleados, sin incluir la relación en la consulta final
  const ejercicio51 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 51: Consulta primero el id de Sistemas y después sus empleados, sin incluir la relación en la consulta final ===');
  console.log(ejercicio51);

  // Ejercicio 52: Calcula el presupuesto máximo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan
  const ejercicio52 = await (async () => {
    const { _max } = await prisma.departamento.aggregate({
        _max: { presupuesto: true },
    });

    if (_max.presupuesto === null) return [];

    const departamentos: Departamento[] = await prisma.departamento.findMany({
        where: { presupuesto: _max.presupuesto },
        orderBy: { id: 'asc' },
    });

    return departamentos;
  })();
  console.log('\n=== Ejercicio 52: Calcula el presupuesto máximo y úsalo en una segunda consulta para recuperar todos los departamentos que lo alcanzan ===');
  console.log(ejercicio52);

  // Ejercicio 53: Repite el ejercicio anterior para el presupuesto mínimo
  const ejercicio53 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 53: Repite el ejercicio anterior para el presupuesto mínimo ===');
  console.log(ejercicio53);

  // Ejercicio 54: Obtén los departamentos con presupuesto superior a la media de todos ellos
  const ejercicio54 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 54: Obtén los departamentos con presupuesto superior a la media de todos ellos ===');
  console.log(ejercicio54);

  // Ejercicio 55: Extrae los ids de departamento asignados a empleados (sin nulos ni duplicados). Usa in para obtener esos departamentos y notIn para obtener los restantes
  const ejercicio55 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 55: Extrae los ids de departamento asignados a empleados (sin nulos ni duplicados). Usa in para obtener esos departamentos y notIn para obtener los restantes ===');
  console.log(ejercicio55);

  // Ejercicio 56: Resuelve la consulta de departamentos con y sin empleados de nuevo, utilizando some y none, sin consultar primero los ids
  const ejercicio56 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 56: Resuelve la consulta de departamentos con y sin empleados de nuevo, utilizando some y none, sin consultar primero los ids ===');
  console.log(ejercicio56);

  // Ejercicio 57: Encuentra los departamentos cuyo presupuesto sea mayor que el de algún otro departamento y los que tengan un presupuesto mayor o igual que todos los demás. Resuélvelo en varios pasos
  const ejercicio57 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 57: Encuentra los departamentos cuyo presupuesto sea mayor que el de algún otro departamento y los que tengan un presupuesto mayor o igual que todos los demás. Resuélvelo en varios pasos ===');
  console.log(ejercicio57);

} finally {
  await prisma.$disconnect();
}
