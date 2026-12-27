import { createHash, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Prisma, PrismaClient } from '@prisma/client';
import { exercises } from './exercises.ts';

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_READ_URL ??
    'postgresql://empleados_lectura:empleados_lectura@localhost:5434/empleados?schema=public' } },
});
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '24kb' }));

type ApiError = { error: string };
type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const hashCode = (code: string) => createHash('sha256').update(code).digest();
const accessCode = process.env.SOLUTIONS_ACCESS_CODE?.trim();
const accessHash = accessCode ? hashCode(accessCode) : null;
const solutions = new Map(exercises.map(({ id, solution }) => [String(id), solution]));
const maxAttempts = 10;
const windowMs = 60_000;
let denied = 0;
let expires = 0;

app.post<{ id: string }, { solution: string } | ApiError, unknown>('/api/soluciones/:id', (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (!accessHash) {
    return res.status(503).json({ error: 'El responsable del laboratorio aún no ha configurado un código de acceso.' });
  }
  const codigo = isObject(req.body) ? req.body.codigo : undefined;
  if (typeof codigo !== 'string' || !codigo.trim() || codigo.length > 128) {
    return res.status(403).json({ error: 'Introduce un código de acceso válido.' });
  }
  const now = Date.now();
  if (now >= expires) {
    denied = 0;
    expires = now + windowMs;
  }
  if (denied >= maxAttempts) {
    res.set('Retry-After', String(Math.ceil((expires - now) / 1000)));
    return res.status(429).json({ error: 'Demasiados intentos. Espera un minuto antes de volver a probar.' });
  }
  if (!timingSafeEqual(hashCode(codigo.trim()), accessHash)) {
    denied++;
    return res.status(403).json({ error: 'El código de acceso no es correcto.' });
  }
  const solution = solutions.get(req.params.id);
  if (solution === undefined) return res.status(404).json({ error: 'No se encontró el ejercicio.' });
  res.json({ solution });
});

const fields = {
  empleado: new Set(['id', 'nif', 'nombre', 'apellido1', 'apellido2', 'idDepartamento']),
  departamento: new Set(['id', 'nombre', 'presupuesto', 'gastos']),
};
const allowedMethods = ['findMany', 'findFirst', 'findUnique', 'count', 'aggregate', 'groupBy'] as const;
type Model = keyof typeof fields;
type Method = (typeof allowedMethods)[number];
const methods = new Set<string>(allowedMethods);

function isModel(value: unknown): value is Model {
  return typeof value === 'string' && Object.hasOwn(fields, value);
}

function isMethod(value: unknown): value is Method {
  return typeof value === 'string' && methods.has(value);
}

function decodeArgs(value: unknown, depth = 0): unknown {
  if (depth > 20) throw new Error('Los argumentos tienen demasiados niveles.');
  if (Array.isArray(value)) return value.map((item) => decodeArgs(item, depth + 1));
  if (!isObject(value)) return value;
  if (Object.hasOwn(value, '$campoPrisma')) {
    const [model, field] = Array.isArray(value.$campoPrisma) ? value.$campoPrisma : [];
    if (!isModel(model) || typeof field !== 'string' || !fields[model].has(field)) {
      throw new Error('Referencia de campo no válida.');
    }
    const references = prisma[model].fields;
    return references[field as keyof typeof references];
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('Clave no admitida.');
    return [key, decodeArgs(item, depth + 1)];
  }));
}

app.get('/api/estado', async (_req, res) => {
  try {
    const [empleados, departamentos] = await Promise.all([prisma.empleado.count(), prisma.departamento.count()]);
    res.json({ conectado: true, empleados, departamentos });
  } catch {
    res.status(503).json({ conectado: false });
  }
});

app.post<Record<string, never>, { data: unknown } | ApiError, unknown>('/api/consulta', async (req, res) => {
  const { model, method, args } = isObject(req.body) ? req.body : {};
  if (!isModel(model) || !isMethod(method)) {
    res.status(400).json({ error: 'Solo se admiten métodos de lectura de empleado y departamento.' });
    return;
  }
  let decoded: unknown;
  try {
    if (args !== undefined && !isObject(args)) {
      throw new Error('Usa un objeto como argumento de la consulta.');
    }
    decoded = decodeArgs(args);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Argumentos de consulta no válidos.' });
    return;
  }
  try {
    // Los argumentos cruzan la API como JSON; Prisma valida los del modelo y método permitidos.
    const reader = prisma[model] as unknown as Record<Method, (args: unknown) => PromiseLike<unknown>>;
    const data = await reader[method](decoded);
    res.json({ data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientValidationError) {
      const message = error.message.replace(/\x1b\[[0-9;]*m/g, '').trim();
      res.status(400).json({ error: message.split('\n\n').at(-1)?.slice(0, 1800) || 'Revisa los argumentos de Prisma.' });
    } else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2021') {
      res.status(503).json({ error: 'Las tablas no existen. Prepara la base con npm run setup.' });
    } else {
      res.status(503).json({ error: 'No se pudo completar la lectura. Comprueba PostgreSQL y la carga inicial.' });
    }
  }
});

if (process.argv.includes('--dist')) {
  app.use(express.static(fileURLToPath(new URL('../dist/prisma-empleados/browser/', import.meta.url))));
}

const port = Number(process.env.API_PORT ?? 3001);
app.listen(port, '127.0.0.1', () => console.log(`API de solo lectura: http://127.0.0.1:${port}`));
