import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const departamentos = [
  ['Desarrollo', 120000, 6000], ['Sistemas', 150000, 21000],
  ['Recursos Humanos', 280000, 25000], ['Contabilidad', 110000, 3000],
  ['I+D', 375000, 380000], ['Proyectos', 0, 0], ['Publicidad', 0, 1000],
];
const empleados = [
  ['00000001A', 'Ana', 'Romero', 'Gil', 1], ['00000002B', 'Luis', 'Vega', 'Díaz', 2],
  ['00000003C', 'Clara', 'Soto', 'Flores', 3], ['00000004D', 'Mario', 'León', null, 4],
  ['00000005E', 'Hugo', 'Molina', 'Paz', 5], ['00000006F', 'Elena', 'Ramos', 'Moreno', 1],
  ['00000007G', 'Sara', 'Ruiz', null, 2], ['00000008H', 'Pablo', 'Ruiz', 'Díaz', 3],
  ['00000009J', 'David', 'Vega', 'López', 2], ['00000010K', 'Inés', 'Campos', 'Soto', 5],
  ['00000011L', 'Lucía', 'Romero', 'Gil', 1], ['00000012M', 'Jorge', 'Salas', 'Paz', null],
  ['00000013N', 'Eva', 'Marín', 'Cano', null],
];

try {
  const cargado = await prisma.$transaction(async (tx) => {
    const [numDepartamentos, numEmpleados] = await Promise.all([
      tx.departamento.count(), tx.empleado.count(),
    ]);
    if (numDepartamentos || numEmpleados) {
      if (numDepartamentos === 7 && numEmpleados === 13) return false;
      throw new Error('Las tablas no están vacías. Usa una base dedicada al laboratorio.');
    }

    for (const [i, [nombre, presupuesto, gastos]] of departamentos.entries()) {
      const { id } = await tx.departamento.create({ data: { nombre, presupuesto, gastos } });
      if (id !== i + 1) throw new Error('La carga requiere las secuencias iniciales del PDF.');
    }
    for (const [i, [nif, nombre, apellido1, apellido2, idDepartamento]] of empleados.entries()) {
      const { id } = await tx.empleado.create({ data: { nif, nombre, apellido1, apellido2, idDepartamento } });
      if (id !== i + 1) throw new Error('La carga requiere las secuencias iniciales del PDF.');
    }
    return true;
  });
  console.log(cargado ? 'Cargados 7 departamentos y 13 empleados.' : 'Las tablas ya contienen 7 departamentos y 13 empleados; no se han modificado.');
} finally {
  await prisma.$disconnect();
}
