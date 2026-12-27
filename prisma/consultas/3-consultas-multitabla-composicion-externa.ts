import { PrismaClient } from '@prisma/client';
import type { Departamento, Empleado } from '@prisma/client';

const prisma = new PrismaClient();

try {
  // Ejercicio 35: Muestra todos los empleados con su departamento, aunque no estén asignados a ninguno
  const ejercicio35 = await (async () => {
    return prisma.empleado.findMany({
        include: { departamento: true },
        orderBy: { id: 'asc' },
    });
  })();
  console.log('\n=== Ejercicio 35: Muestra todos los empleados con su departamento, aunque no estén asignados a ninguno ===');
  console.log(ejercicio35);

  // Ejercicio 36: Encuentra los empleados pendientes de asignación
  const ejercicio36 = await (async () => {
    return prisma.empleado.findMany({
        where: { idDepartamento: null },
        orderBy: { id: 'asc' },
    });
  })();
  console.log('\n=== Ejercicio 36: Encuentra los empleados pendientes de asignación ===');
  console.log(ejercicio36);

  // Ejercicio 37: Encuentra los departamentos que todavía no tienen personal
  const ejercicio37 = await (async () => {
    return prisma.departamento.findMany({
        where: {
          empleados: { none: {} },
        },
        orderBy: { id: 'asc' }, // opcional, para un orden determinista
    });
  })();
  console.log('\n=== Ejercicio 37: Encuentra los departamentos que todavía no tienen personal ===');
  console.log(ejercicio37);

  // Ejercicio 38: Muestra todos los empleados y departamentos en un listado conjunto; conserva tanto los empleados sin departamento como los departamentos sin empleados. Ordena por departamento, con los valores nulos al final
  const ejercicio38 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 38: Muestra todos los empleados y departamentos en un listado conjunto; conserva tanto los empleados sin departamento como los departamentos sin empleados. Ordena por departamento, con los valores nulos al final ===');
  console.log(ejercicio38);

  // Ejercicio 39: Muestra únicamente los casos sin relación: empleados sin departamento y departamentos vacíos, en un mismo listado
  const ejercicio39 = await (async () => {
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
  })();
  console.log('\n=== Ejercicio 39: Muestra únicamente los casos sin relación: empleados sin departamento y departamentos vacíos, en un mismo listado ===');
  console.log(ejercicio39);

} finally {
  await prisma.$disconnect();
}
