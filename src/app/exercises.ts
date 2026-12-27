import catalog from './exercise-catalog.json';

export const codeGap = '/* tu código aquí */';

export interface Exercise {
  id: number;
  block: string;
  title: string;
  prompt: string;
  hint?: string;
  expected: {
    variable: string;
    type: string;
    multiStep?: boolean;
  };
}

interface Block {
  key: string;
  title: string;
  hint: string;
  exercises: Exercise[];
}

export const blocks: Block[] = catalog;
export const exercises = blocks.flatMap(block => block.exercises);

export function expectedAssignment({ expected }: Exercise): string {
  return `const ${expected.variable}: ${expected.type}`;
}

export function initialCode(exercise: Exercise): string {
  const { variable, type, multiStep } = exercise.expected;
  const models = ['Empleado', 'Departamento'].filter(model => new RegExp(`\\b${model}\\b`).test(type));
  const imports = models.length ? `import type { ${models.join(', ')} } from '@prisma/client';\n\n` : '';
  const instructions = multiStep
    ? '// Escribe aquí las consultas auxiliares y asigna el resultado.'
    : '// Sustituye el hueco por tu llamada a Prisma.';
  return `${imports}${instructions}\n${expectedAssignment(exercise)} = ${multiStep ? '' : 'await '}${codeGap};\n\nreturn ${variable};`;
}
