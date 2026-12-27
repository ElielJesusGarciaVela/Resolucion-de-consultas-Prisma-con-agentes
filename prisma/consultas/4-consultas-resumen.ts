import { PrismaClient } from '@prisma/client';
import type { Departamento, Empleado } from '@prisma/client';

const prisma = new PrismaClient();

try {
  // Ejercicio 40: Calcula el presupuesto total de la empresa
  const ejercicio40 = await (async () => {
    return prisma.departamento.aggregate({
        _sum: {
          presupuesto: true,
        },
    });
  })();
  console.log('\n=== Ejercicio 40: Calcula el presupuesto total de la empresa ===');
  console.log(ejercicio40);

  // Ejercicio 41: Calcula el presupuesto medio por departamento
  const ejercicio41 = await (async () => {
    return prisma.departamento.aggregate({
        _avg: {
          presupuesto: true,
        },
    });
  })();
  console.log('\n=== Ejercicio 41: Calcula el presupuesto medio por departamento ===');
  console.log(ejercicio41);

  // Ejercicio 42: Obtén el presupuesto mínimo y el máximo
  const ejercicio42 = await (async () => {
    return prisma.departamento.aggregate({
        _min: {
          presupuesto: true,
        },
        _max: {
          presupuesto: true,
        },
    });
  })();
  console.log('\n=== Ejercicio 42: Obtén el presupuesto mínimo y el máximo ===');
  console.log(ejercicio42);

  // Ejercicio 43: Muestra los departamentos que tienen el presupuesto mínimo, incluyendo empates
  const ejercicio43 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 43: Muestra los departamentos que tienen el presupuesto mínimo, incluyendo empates ===');
  console.log(ejercicio43);

  // Ejercicio 44: Muestra los departamentos que tienen el presupuesto máximo, incluyendo empates
  const ejercicio44 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 44: Muestra los departamentos que tienen el presupuesto máximo, incluyendo empates ===');
  console.log(ejercicio44);

  // Ejercicio 45: Cuenta los empleados de toda la empresa
  const ejercicio45 = await (async () => {
    return prisma.empleado.count();
  })();
  console.log('\n=== Ejercicio 45: Cuenta los empleados de toda la empresa ===');
  console.log(ejercicio45);

  // Ejercicio 46: Cuenta los empleados que tienen segundo apellido
  const ejercicio46 = await (async () => {
    return prisma.empleado.count({
        where: {
          apellido2: { not: null },
        },
    });
  })();
  console.log('\n=== Ejercicio 46: Cuenta los empleados que tienen segundo apellido ===');
  console.log(ejercicio46);

  // Ejercicio 47: Cuenta los empleados de cada departamento con personal; muestra nombre y número de empleados
  const ejercicio47 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 47: Cuenta los empleados de cada departamento con personal; muestra nombre y número de empleados ===');
  console.log(ejercicio47);

  // Ejercicio 48: Muestra únicamente los departamentos con más de dos empleados, junto con su recuento
  const ejercicio48 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 48: Muestra únicamente los departamentos con más de dos empleados, junto con su recuento ===');
  console.log(ejercicio48);

  // Ejercicio 49: Muestra el recuento de todos los departamentos, incluidos los que tienen cero empleados
  const ejercicio49 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 49: Muestra el recuento de todos los departamentos, incluidos los que tienen cero empleados ===');
  console.log(ejercicio49);

  // Ejercicio 50: Muestra el recuento de empleados de cada departamento con presupuesto superior a 200 000 €
  const ejercicio50 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 50: Muestra el recuento de empleados de cada departamento con presupuesto superior a 200 000 € ===');
  console.log(ejercicio50);

} finally {
  await prisma.$disconnect();
}
