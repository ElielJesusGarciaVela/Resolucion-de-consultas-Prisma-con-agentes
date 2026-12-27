import { transform } from 'sucrase';

export function transpileSnippet(source: string): string {
  try {
    return transform(source, { transforms: ['typescript'], disableESTransforms: true }).code;
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Sintaxis no reconocida.';
    throw new Error(`Revisa la sintaxis TypeScript: ${detail}`);
  }
}

const readCall = String.raw`(?:await\s+)?prisma\.(empleado|departamento)\.(findMany|findFirst|count)\s*\(\s*\)`;
const simpleExpression = new RegExp(String.raw`^\s*(?:return[ \t]+)?${readCall}\s*;?\s*$`);
const simpleAssignment = new RegExp(String.raw`^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*${readCall}\s*(?:;|\r?\n)\s*return[ \t]+\1\s*;?\s*$`);

export function readWithoutArguments(code: string): { model: string; method: string } | null {
  const source = code.replace(/^\s*\/\/[^\r\n]*$/gm, '').replace(/\/\/[^\r\n]*$/, '');
  const expression = simpleExpression.exec(source);
  if (expression) return { model: expression[1], method: expression[2] };
  const assignment = simpleAssignment.exec(source);
  if (assignment) return { model: assignment[2], method: assignment[3] };
  return null;
}
