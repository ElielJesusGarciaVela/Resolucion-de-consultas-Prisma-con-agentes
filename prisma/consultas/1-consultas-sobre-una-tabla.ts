import { PrismaClient } from '@prisma/client';
import type { Departamento, Empleado } from '@prisma/client';

const prisma = new PrismaClient();

try {
  // Ejercicio 01: Muestra todos los datos de los empleados
  const ejercicio01 = await (async () => {
    const empleados: Empleado[] = await prisma.empleado.findMany();

    return empleados;
  })();
  console.log('\n=== Ejercicio 01: Muestra todos los datos de los empleados ===');
  console.log(ejercicio01);

  // Ejercicio 02: Obtén únicamente el nombre y los dos apellidos de cada empleado
  const ejercicio02 = await (async () => {
    const empleados: Pick<Empleado, 'nombre' | 'apellido1' | 'apellido2'>[] =
    await prisma.empleado.findMany({
        select: {
          nombre: true,
          apellido1: true,
          apellido2: true
        }
    });
    return empleados;
  })();
  console.log('\n=== Ejercicio 02: Obtén únicamente el nombre y los dos apellidos de cada empleado ===');
  console.log(ejercicio02);

  // Ejercicio 03: Extrae los primeros apellidos sin duplicados
  const ejercicio03 = await (async () => {
    return prisma.empleado.findMany({
      select: { apellido1: true },
      distinct: ['apellido1'],
    });
  })();
  console.log('\n=== Ejercicio 03: Extrae los primeros apellidos sin duplicados ===');
  console.log(ejercicio03);

  // Ejercicio 04: Muestra los identificadores de departamento que aparecen en los empleados, sin repetición (incluye null si existe)
  const ejercicio04 = await (async () => {
    const departamentos = await prisma.empleado.findMany({
        select: { idDepartamento: true },
        distinct: ['idDepartamento'],
        orderBy: { idDepartamento: 'asc' },
    });

    return departamentos;
  })();
  console.log('\n=== Ejercicio 04: Muestra los identificadores de departamento que aparecen en los empleados, sin repetición (incluye null si existe) ===');
  console.log(ejercicio04);

  // Ejercicio 05: Construye una columna de nombre completo, sin escribir «null» si falta un apellido
  const ejercicio05 = await (async () => {
    const empleados = await prisma.empleado.findMany({
        select: { nombre: true, apellido1: true, apellido2: true },
    });

    const nombres = empleados.map(({ nombre, apellido1, apellido2 }) => ({
          nombreCompleto: [nombre, apellido1, apellido2].filter(Boolean).join(' '),
    }));

    return nombres;
  })();
  console.log('\n=== Ejercicio 05: Construye una columna de nombre completo, sin escribir «null» si falta un apellido ===');
  console.log(ejercicio05);

  // Ejercicio 06: Presenta el nombre completo en mayúsculas y, en otra columna, en minúsculas
  const ejercicio06 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 06: Presenta el nombre completo en mayúsculas y, en otra columna, en minúsculas ===');
  console.log(ejercicio06);

  // Ejercicio 07: Separa cada NIF de prueba en su parte numérica y su letra final; conserva el identificador del empleado
  const ejercicio07 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 07: Separa cada NIF de prueba en su parte numérica y su letra final; conserva el identificador del empleado ===');
  console.log(ejercicio07);

  // Ejercicio 08: Calcula el saldo disponible de cada departamento: presupuesto menos gastos
  const ejercicio08 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 08: Calcula el saldo disponible de cada departamento: presupuesto menos gastos ===');
  console.log(ejercicio08);

  // Ejercicio 09: Ordena los departamentos por saldo disponible, de menor a mayor
  const ejercicio09 = await (async () => {
    const departamentos = await prisma.departamento.findMany({
        select: { id: true, nombre: true, presupuesto: true, gastos: true },
    });

    const saldos = departamentos.map(({ id, nombre, presupuesto, gastos }) => ({
          id,
          nombre,
          saldo: presupuesto - gastos,
    }));

    return saldos.sort((a, b) => a.saldo - b.saldo);
  })();
  console.log('\n=== Ejercicio 09: Ordena los departamentos por saldo disponible, de menor a mayor ===');
  console.log(ejercicio09);

  // Ejercicio 10: Ordena los nombres de departamentos de A a Z y después de Z a A
  const ejercicio10 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 10: Ordena los nombres de departamentos de A a Z y después de Z a A ===');
  console.log(ejercicio10);

  // Ejercicio 11: Ordena a los empleados por apellido1, apellido2 y nombre, de forma ascendente
  const ejercicio11 = await (async () => {
    return prisma.empleado.findMany({
        orderBy: [
          { apellido1: 'asc' },
          { apellido2: 'asc' },
          { nombre: 'asc' },
        ],
    });
  })();
  console.log('\n=== Ejercicio 11: Ordena a los empleados por apellido1, apellido2 y nombre, de forma ascendente ===');
  console.log(ejercicio11);

  // Ejercicio 12: Selecciona los tres departamentos con mayor presupuesto y los tres con menor presupuesto
  const ejercicio12 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 12: Selecciona los tres departamentos con mayor presupuesto y los tres con menor presupuesto ===');
  console.log(ejercicio12);

  // Ejercicio 13: Selecciona los dos departamentos con mayor gasto y los dos con menor gasto
  const ejercicio13 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 13: Selecciona los dos departamentos con mayor gasto y los dos con menor gasto ===');
  console.log(ejercicio13);

  // Ejercicio 14: Ordenando por id, recupera cinco empleados desde la tercera posición incluida
  const ejercicio14 = await (async () => {
    return prisma.empleado.findMany({
        orderBy: { id: 'asc' },
        skip: 2,
        take: 5,
    });
  })();
  console.log('\n=== Ejercicio 14: Ordenando por id, recupera cinco empleados desde la tercera posición incluida ===');
  console.log(ejercicio14);

  // Ejercicio 15: Muestra los departamentos con presupuesto de al menos 150 000 €
  const ejercicio15 = await (async () => {
    return prisma.departamento.findMany({
        where: {
          presupuesto: { gte: 150000 },
        },
        orderBy: { id: 'asc' },
    });
  })();
  console.log('\n=== Ejercicio 15: Muestra los departamentos con presupuesto de al menos 150 000 € ===');
  console.log(ejercicio15);

  // Ejercicio 16: Encuentra los departamentos que han gastado menos de 5 000 €
  const ejercicio16 = await (async () => {
    return prisma.departamento.findMany({
        where: {
          gastos: { lt: 5000 },
        },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 16: Encuentra los departamentos que han gastado menos de 5 000 € ===');
  console.log(ejercicio16);

  // Ejercicio 17: Filtra departamentos cuyo presupuesto esté entre 100 000 y 200 000 €, incluidos los extremos
  const ejercicio17 = await (async () => {
    return prisma.departamento.findMany({
        where: {
          presupuesto: {
            gte: 100000,
            lte: 200000,
          },
        },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 17: Filtra departamentos cuyo presupuesto esté entre 100 000 y 200 000 €, incluidos los extremos ===');
  console.log(ejercicio17);

  // Ejercicio 18: Muestra los departamentos cuyo presupuesto esté fuera de ese intervalo
  const ejercicio18 = await (async () => {
    return prisma.departamento.findMany({
        where: {
          OR: [
            { presupuesto: { lt: 100000 } },
            { presupuesto: { gt: 200000 } },
          ],
        },
    });
  })();
  console.log('\n=== Ejercicio 18: Muestra los departamentos cuyo presupuesto esté fuera de ese intervalo ===');
  console.log(ejercicio18);

  // Ejercicio 19: Clasifica los departamentos en tres consultas: gastos superiores, inferiores o iguales al presupuesto
  const ejercicio19 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 19: Clasifica los departamentos en tres consultas: gastos superiores, inferiores o iguales al presupuesto ===');
  console.log(ejercicio19);

  // Ejercicio 20: Obtén los empleados sin segundo apellido y, en otra consulta, los que sí lo tienen
  const ejercicio20 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 20: Obtén los empleados sin segundo apellido y, en otra consulta, los que sí lo tienen ===');
  console.log(ejercicio20);

  // Ejercicio 21: Busca empleados con segundo apellido López
  const ejercicio21 = await (async () => {
    return prisma.empleado.findMany({
        where: { apellido2: 'López' },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 21: Busca empleados con segundo apellido López ===');
  console.log(ejercicio21);

  // Ejercicio 22: Busca empleados con segundo apellido Díaz o Moreno
  const ejercicio22 = await (async () => {
    return prisma.empleado.findMany({
        where: {
          apellido2: { in: ['Díaz', 'Moreno'] },
        },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 22: Busca empleados con segundo apellido Díaz o Moreno ===');
  console.log(ejercicio22);

  // Ejercicio 23: Muestra el nombre, apellidos y NIF de los empleados del departamento 3
  const ejercicio23 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 23: Muestra el nombre, apellidos y NIF de los empleados del departamento 3 ===');
  console.log(ejercicio23);

  // Ejercicio 24: Repite la consulta anterior para los departamentos 2, 4 y 5
  const ejercicio24 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 24: Repite la consulta anterior para los departamentos 2, 4 y 5 ===');
  console.log(ejercicio24);

} finally {
  await prisma.$disconnect();
}
