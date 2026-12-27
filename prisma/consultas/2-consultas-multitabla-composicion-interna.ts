import { PrismaClient } from '@prisma/client';
import type { Departamento, Empleado } from '@prisma/client';

const prisma = new PrismaClient();

try {
  // Ejercicio 25: Obtén los empleados asignados a un departamento e incluye los datos de este
  const ejercicio25 = await (async () => {
    return prisma.empleado.findMany({
        where: { idDepartamento: { not: null } },
        include: { departamento: true },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 25: Obtén los empleados asignados a un departamento e incluye los datos de este ===');
  console.log(ejercicio25);

  // Ejercicio 26: Repite la consulta ordenando por nombre de departamento y después por apellidos y nombre del empleado
  const ejercicio26 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 26: Repite la consulta ordenando por nombre de departamento y después por apellidos y nombre del empleado ===');
  console.log(ejercicio26);

  // Ejercicio 27: Lista id y nombre de los departamentos que tienen al menos un empleado
  const ejercicio27 = await (async () => {
    return prisma.departamento.findMany({
        where: {
          empleados: { some: {} },
        },
        select: { id: true, nombre: true },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 27: Lista id y nombre de los departamentos que tienen al menos un empleado ===');
  console.log(ejercicio27);

  // Ejercicio 28: Para esos mismos departamentos, calcula su saldo disponible
  const ejercicio28 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 28: Para esos mismos departamentos, calcula su saldo disponible ===');
  console.log(ejercicio28);

  // Ejercicio 29: Encuentra el nombre del departamento de la empleada con NIF 00000006F
  const ejercicio29 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 29: Encuentra el nombre del departamento de la empleada con NIF 00000006F ===');
  console.log(ejercicio29);

  // Ejercicio 30: Localiza el departamento de Pablo Ruiz Díaz utilizando su nombre y apellidos
  const ejercicio30 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 30: Localiza el departamento de Pablo Ruiz Díaz utilizando su nombre y apellidos ===');
  console.log(ejercicio30);

  // Ejercicio 31: Muestra los empleados de I+D ordenados por apellidos y nombre
  const ejercicio31 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 31: Muestra los empleados de I+D ordenados por apellidos y nombre ===');
  console.log(ejercicio31);

  // Ejercicio 32: Muestra los empleados de Sistemas, Contabilidad e I+D con el mismo orden
  const ejercicio32 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 32: Muestra los empleados de Sistemas, Contabilidad e I+D con el mismo orden ===');
  console.log(ejercicio32);

  // Ejercicio 33: Encuentra los empleados de departamentos cuyo presupuesto quede fuera del intervalo de 100 000 a 200 000 €
  const ejercicio33 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 33: Encuentra los empleados de departamentos cuyo presupuesto quede fuera del intervalo de 100 000 a 200 000 € ===');
  console.log(ejercicio33);

  // Ejercicio 34: Obtén los departamentos donde al menos un empleado carece de segundo apellido, sin repetir departamentos
  const ejercicio34 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 34: Obtén los departamentos donde al menos un empleado carece de segundo apellido, sin repetir departamentos ===');
  console.log(ejercicio34);

} finally {
  await prisma.$disconnect();
}
