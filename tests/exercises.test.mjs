import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { exercises, publicCatalog } from '../server/exercises.ts';

const port = '3301';
const url = `http://127.0.0.1:${port}`;
const accessCode = 'codigo-solo-para-pruebas';
let api;

before(async () => {
  api = spawn(process.execPath, ['--experimental-strip-types', '--env-file-if-exists=.env', 'server/index.ts'], {
    env: { ...process.env, API_PORT: port, SOLUTIONS_ACCESS_CODE: accessCode },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const ready = await Promise.race([
    once(api.stdout, 'data'),
    once(api, 'exit').then(() => { throw new Error('No se pudo iniciar la API de pruebas.'); }),
  ]);
  assert.match(String(ready[0]), /API de solo lectura/);
  const response = await fetch(`${url}/api/estado`);
  assert.equal(response.status, 200, 'Primero ejecuta npm run setup.');
  assert.deepEqual(await response.json(), { conectado: true, empleados: 13, departamentos: 7 });
});

after(() => { api?.kill(); });

async function request(model, method, args) {
  return fetch(`${url}/api/consulta`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, method, args }),
  });
}

const methods = ['findMany', 'findFirst', 'findUnique', 'count', 'aggregate', 'groupBy'];
const prisma = Object.fromEntries(['empleado', 'departamento'].map(model => [model, {
  fields: { presupuesto: { $campoPrisma: [model, 'presupuesto'] } },
  ...Object.fromEntries(methods.map(method => [method, async args => {
    const response = await request(model, method, args);
    const { error, data } = await response.json();
    assert.ok(response.ok, error);
    return data;
  }])),
}]));

// Se compilan únicamente las soluciones versionadas, nunca entradas de usuarios.
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

test('El catálogo conserva los 57 números del PDF', () => {
  assert.deepEqual(exercises.map(e => e.id), Array.from({ length: 57 }, (_, i) => i + 1));
});

test('El catálogo público está actualizado y no contiene soluciones', () => {
  const catalog = JSON.parse(readFileSync(new URL('../src/app/exercise-catalog.json', import.meta.url), 'utf8'));
  assert.deepEqual(catalog, JSON.parse(JSON.stringify(publicCatalog)));
  assert.ok(catalog.every(b => b.exercises.every(e => !Object.hasOwn(e, 'solution'))));
});

function requestSolution(id, codigo) {
  return fetch(`${url}/api/soluciones/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo }),
  });
}

test('La API no entrega soluciones sin un código válido', async () => {
  for (const code of [undefined, 'incorrecto']) {
    const response = await requestSolution(1, code);
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal((await response.json()).solution, undefined);
  }
  const response = await requestSolution(1, accessCode);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { solution: exercises[0].solution });
});

test('La API limita los intentos de acceso incorrectos', async () => {
  let response;
  for (let i = 0; i < 11; i++) response = await requestSolution(1, 'incorrecto');
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get('retry-after')) > 0);
  assert.equal((await response.json()).solution, undefined);
});

test('La API no permite modificar los datos', async () => {
  const response = await request('empleado', 'create', { data: {} });
  assert.equal(response.status, 400);
});

const checks = {
  1: data => assert.equal(data.length, 13),
  4: data => assert.equal(data.filter(e => e.idDepartamento === null).length, 1),
  7: data => assert.deepEqual(data.find(e => e.id === 1), { id: 1, numero: '00000001', letra: 'A' }),
  14: data => assert.deepEqual(data.map(e => e.id), [3, 4, 5, 6, 7]),
  19: data => assert.deepEqual(Object.values(data).map(rows => rows.length), [2, 4, 1]),
  25: data => assert.equal(data.length, 11),
  29: data => assert.deepEqual(data, { nombre: 'Desarrollo' }),
  36: data => assert.deepEqual(data.map(e => e.nombre).sort(), ['Eva', 'Jorge']),
  38: data => {
    assert.equal(data.length, 15);
    assert.equal(data.filter(e => e.empleado === null).length, 2);
    assert.deepEqual(data.slice(-2).map(e => e.departamento), [null, null]);
  },
  39: data => assert.equal(data.length, 4),
  40: data => assert.equal(data._sum.presupuesto, 1035000),
  43: data => assert.deepEqual(data.map(d => d.nombre).sort(), ['Proyectos', 'Publicidad']),
  45: data => assert.equal(data, 13),
  46: data => assert.equal(data, 11),
  48: data => assert.deepEqual(data.map(d => d.nombre).sort(), ['Desarrollo', 'Sistemas']),
  49: data => {
    assert.equal(data.reduce((sum, d) => sum + d.empleados, 0), 11);
    assert.equal(data.filter(d => d.empleados === 0).length, 2);
  },
  55: data => assert.deepEqual(Object.values(data).map(rows => rows.length), [5, 2]),
  57: data => assert.deepEqual(Object.values(data).map(rows => rows.length), [5, 1]),
};

for (const exercise of exercises) {
  test(`${exercise.id}. ${exercise.title}`, async () => {
    let run;
    try { run = new AsyncFunction('prisma', `return (${exercise.solution});`); }
    catch { run = new AsyncFunction('prisma', exercise.solution); }
    const data = await run(prisma);
    assert.notEqual(data, undefined);
    checks[exercise.id]?.(data);
  });
}
