import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exercises, publicCatalog } from '../server/exercises.ts';
import { readWithoutArguments, transpileSnippet } from '../src/app/snippet.ts';

test('Los 57 ejercicios indican una variable con una anotación TypeScript válida', () => {
  const entries = publicCatalog.flatMap(block => block.exercises);
  assert.equal(entries.length, 57);
  for (const { id, expected } of entries) {
    assert.ok(expected?.variable && expected?.type, `Falta la asignación del ejercicio ${id}`);
    const source = `const ${expected.variable}: ${expected.type} = null;\nreturn ${expected.variable};`;
    assert.ok(transpileSnippet(source).includes(`return ${expected.variable};`));
  }
});

test('Una lectura simple con tipo e importación solo de tipos conserva la vía directa', () => {
  const source = `import type { Empleado } from '@prisma/client';
// Recupera toda la tabla
const empleados: Empleado[] = await prisma.empleado.findMany();
return empleados;`;
  const js = transpileSnippet(source);
  assert.doesNotMatch(js, /import|Empleado\[\]/);
  assert.deepEqual(readWithoutArguments(js), { model: 'empleado', method: 'findMany' });
});

test('Una consulta con filtros se conserva para el entorno aislado', () => {
  const source = `const total: number = await prisma.empleado.count({ where: { apellido2: { not: null } } });
return total;`;
  const js = transpileSnippet(source);
  assert.match(js, /apellido2/);
  assert.equal(readWithoutArguments(js), null);
});

test('Las soluciones de referencia existentes también se pueden ejecutar en el editor TypeScript', () => {
  for (const { solution } of exercises) assert.ok(transpileSnippet(solution).trim());
});
