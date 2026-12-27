interface ExpectedResult {
  variable: string;
  type: string;
  multiStep?: boolean;
}

const result = (variable: string, type: string, multiStep = false): ExpectedResult => ({
  variable, type, ...(multiStep ? { multiStep } : {}),
});

const empleados = result('empleados', 'Empleado[]');
const departamentos = result('departamentos', 'Departamento[]');
const nombres = `Pick<Departamento, 'nombre'>[]`;
const saldos = result('saldos', '{ id: number; nombre: string; saldo: number }[]', true);
const extremos = result('extremos', '{ mayores: Departamento[]; menores: Departamento[] }', true);
const datosEmpleado = result('empleados', `Pick<Empleado, 'nombre' | 'apellido1' | 'apellido2' | 'nif'>[]`);
const conDepartamento = result('empleados', '(Empleado & { departamento: Departamento | null })[]');
const listado = result('listado', '{ empleado: Empleado | null; departamento: Departamento | null }[]', true);
const recuentos = result('recuentos', '{ nombre: string; empleados: number }[]', true);
const porPersonal = result('porPersonal', '{ conPersonal: Departamento[]; sinPersonal: Departamento[] }', true);

export const expectedResults: Readonly<Record<number, ExpectedResult>> = {
  // A. Una sola tabla
  1: empleados,
  2: result('empleados', `Pick<Empleado, 'nombre' | 'apellido1' | 'apellido2'>[]`),
  3: result('apellidos', `Pick<Empleado, 'apellido1'>[]`),
  4: result('idsDepartamentos', `Pick<Empleado, 'idDepartamento'>[]`),
  5: result('nombres', '{ nombreCompleto: string }[]', true),
  6: result('nombres', '{ mayusculas: string; minusculas: string }[]', true),
  7: result('nifs', '{ id: number; numero: string; letra: string }[]', true),
  8: saldos,
  9: saldos,
  10: result('ordenados', `{\n  ascendente: ${nombres};\n  descendente: ${nombres};\n}`, true),
  11: empleados,
  12: extremos,
  13: extremos,
  14: empleados,
  15: departamentos,
  16: departamentos,
  17: departamentos,
  18: departamentos,
  19: result('clasificacion', '{\n  superiores: Departamento[];\n  inferiores: Departamento[];\n  iguales: Departamento[];\n}', true),
  20: result('porSegundoApellido', '{ sinApellido: Empleado[]; conApellido: Empleado[] }', true),
  21: empleados,
  22: empleados,
  23: datosEmpleado,
  24: datosEmpleado,
  // B. Empleados con departamento
  25: conDepartamento,
  26: conDepartamento,
  27: result('departamentos', `Pick<Departamento, 'id' | 'nombre'>[]`),
  28: saldos,
  29: result('departamento', `Pick<Departamento, 'nombre'> | null`, true),
  30: result('departamento', 'Departamento | null', true),
  31: empleados,
  32: empleados,
  33: empleados,
  34: departamentos,
  // C. Relaciones opcionales
  35: conDepartamento,
  36: empleados,
  37: departamentos,
  38: listado,
  39: listado,
  // D. Agregación y agrupación
  40: result('resumen', '{ _sum: { presupuesto: number | null } }'),
  41: result('resumen', '{ _avg: { presupuesto: number | null } }'),
  42: result('extremos', '{\n  _min: { presupuesto: number | null };\n  _max: { presupuesto: number | null };\n}'),
  43: result('departamentos', 'Departamento[]', true),
  44: result('departamentos', 'Departamento[]', true),
  45: result('total', 'number'),
  46: result('total', 'number'),
  47: recuentos,
  48: recuentos,
  49: recuentos,
  50: recuentos,
  // E. Consultas en varios pasos
  51: result('empleados', 'Empleado[]', true),
  52: result('departamentos', 'Departamento[]', true),
  53: result('departamentos', 'Departamento[]', true),
  54: result('departamentos', 'Departamento[]', true),
  55: porPersonal,
  56: porPersonal,
  57: result('comparacion', '{\n  mayorQueAlgunOtro: Departamento[];\n  mayorOIgualQueTodos: Departamento[];\n}', true),
};
