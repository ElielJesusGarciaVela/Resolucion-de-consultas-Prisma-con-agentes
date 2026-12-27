import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, ElementRef, signal, viewChild } from '@angular/core';
import { blocks, codeGap, exercises, expectedAssignment, initialCode, type Exercise } from './exercises';
import { Icon } from './icon';
import { consulta, ejecutar, type Json } from './runner';

const schema = [
  { table: 'departamento', fields: [
    { name: 'id', type: 'SERIAL', tag: 'PK' },
    { name: 'nombre', type: 'VARCHAR(100)' },
    { name: 'presupuesto', type: 'DOUBLE PRECISION' },
    { name: 'gastos', type: 'DOUBLE PRECISION' },
  ] },
  { table: 'empleado', fields: [
    { name: 'id', type: 'SERIAL', tag: 'PK' },
    { name: 'nif', type: 'VARCHAR(9)', tag: 'UQ' },
    { name: 'nombre', type: 'VARCHAR(100)' },
    { name: 'apellido1', type: 'VARCHAR(100)' },
    { name: 'apellido2', type: 'VARCHAR(100)', tag: 'NULL' },
    { name: 'id_departamento', type: 'INTEGER', tag: 'FK', optional: true },
  ] },
];

interface Table {
  name: string;
  columns: string[];
  rows: Json[][];
  list: boolean;
}

type SidePanel = 'exercises' | 'schema';

function isObject(value: Json): value is Record<string, Json> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function flatten(value: Json, label = 'resultado', depth = 0): Record<string, Json> {
  if (!isObject(value) || !Object.keys(value).length) return { [label]: value };
  return Object.fromEntries(Object.entries(value).flatMap(([key, item]) =>
    isObject(item) && Object.keys(item).length && depth < 2
      ? Object.entries(flatten(item, key, depth + 1)).map(([child, cell]) => [`${key}.${child}`, cell])
      : [[key, item]],
  ));
}

function makeTable(name: string, value: Json): Table {
  const list = Array.isArray(value);
  const rows = (list ? value : [value]).map(item => flatten(item));
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  return { name, list, columns, rows: rows.map(row => columns.map(column => Object.hasOwn(row, column) ? row[column] : null)) };
}

function readStorage<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; }
}

function saveStorage(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* La práctica sigue sin almacenamiento. */ }
}

@Component({
  selector: 'app-root',
  imports: [Icon, NgTemplateOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly blocks = blocks;
  readonly exercises = exercises;
  readonly schema = schema;
  readonly panels = signal({
    exercises: true,
    schema: true,
    ...readStorage<Partial<Record<SidePanel, boolean>>>('prisma-lab-panels', {}),
  });
  readonly completed = signal(readStorage<number[]>('prisma-lab-completed', []));
  readonly active = signal(exercises.find(e => e.id === readStorage('prisma-lab-active', 1)) ?? exercises[0]);
  readonly block = computed(() => blocks.find(b => b.key === this.active().block)!);
  readonly openBlock = signal(this.active().block);
  readonly drafts = signal(readStorage<Record<number, string>>('prisma-lab-drafts', {}));
  readonly referenceDraft = signal<string | null>(null);
  readonly code = computed(() => this.referenceDraft() ?? this.drafts()[this.active().id] ?? initialCode(this.active()));
  readonly assignment = computed(() => expectedAssignment(this.active()));
  readonly status = signal<'checking' | 'connected' | 'offline'>('checking');
  readonly totals = signal({ empleados: 13, departamentos: 7 });
  readonly busy = signal(false);
  readonly showHint = signal(false);
  readonly solution = signal<string | null>(null);
  readonly solutionBusy = signal(false);
  readonly solutionError = signal('');
  readonly showPrisma = signal(false);
  readonly result = signal<{ value: Json; ms: number } | null>(null);
  readonly error = signal('');
  readonly jsonView = signal(false);
  readonly resultJson = computed(() => JSON.stringify(this.result()?.value, null, 2));
  readonly resultTables = computed(() => {
    const result = this.result();
    if (!result) return [];
    if (isObject(result.value) && Object.values(result.value).some(Array.isArray)) {
      return Object.entries(result.value).map(([key, value]) => makeTable(key, value));
    }
    return [makeTable('', result.value)];
  });
  readonly lineNumbers = computed(() => this.code().split('\n').map((_, i) => i + 1));
  readonly codeTokens = computed(() => this.code().split(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b(?:await|return|const|let|if|else|true|false|null|new|throw|import|from|type|as)\b|\b(?:Empleado|Departamento|Pick|Array|number|string|boolean)\b|\b\d+(?:\.\d+)?\b)/g)
    .map((text, i) => ({
      text,
      color: i % 2 === 0 ? '' : /^\/[/*]/.test(text) ? 'comment' : /^['"]/.test(text) ? 'string' : /^\d/.test(text) ? 'number'
        : /^(Empleado|Departamento|Pick|Array|number|string|boolean)$/.test(text) ? 'type-token' : 'keyword',
    })));
  readonly dataTab = signal<'departamento' | 'empleado'>('departamento');
  readonly dataTable = signal<Table | null>(null);
  readonly dataError = signal('');
  readonly dataDialog = viewChild<ElementRef<HTMLDialogElement>>('dataDialog');
  readonly accessDialog = viewChild<ElementRef<HTMLDialogElement>>('accessDialog');
  readonly editor = viewChild<ElementRef<HTMLTextAreaElement>>('editor');
  readonly highlight = viewChild<ElementRef<HTMLElement>>('highlight');
  readonly gutter = viewChild<ElementRef<HTMLElement>>('gutter');
  readonly prismaSchema = `model Departamento {
  id          Int        @id @default(autoincrement())
  nombre      String     @db.VarChar(100)
  presupuesto Float
  gastos      Float
  empleados   Empleado[]
  @@map("departamento")
}

model Empleado {
  id             Int           @id @default(autoincrement())
  nif            String        @unique @db.VarChar(9)
  nombre         String        @db.VarChar(100)
  apellido1      String        @db.VarChar(100)
  apellido2      String?       @db.VarChar(100)
  idDepartamento Int?          @map("id_departamento")
  departamento   Departamento? @relation(fields: [idDepartamento], references: [id], onDelete: SetNull)
  @@map("empleado")
}`;
  private runVersion = 0;
  private dataVersion = 0;
  private solutionCode = '';
  private solutionRequest?: AbortController;

  constructor() { void this.refreshStatus(); }

  num(n: number) { return String(n).padStart(2, '0'); }
  cell(value: Json) { return value === null ? 'null' : typeof value === 'object' ? JSON.stringify(value) : String(value); }

  toggleHint() { this.showHint.update(value => !value); }
  togglePrisma() { this.showPrisma.update(value => !value); }
  toggleJson() { this.jsonView.update(value => !value); }

  togglePanel(panel: SidePanel) {
    this.panels.update(panels => ({ ...panels, [panel]: !panels[panel] }));
    saveStorage('prisma-lab-panels', this.panels());
  }

  toggleSolution() {
    if (this.solutionBusy()) return;
    this.solutionError.set('');
    if (this.solution() !== null) {
      this.solution.set(null);
    } else if (this.solutionCode) {
      void this.requestSolution(this.solutionCode);
    } else {
      this.accessDialog()?.nativeElement.showModal();
    }
  }

  submitSolutionCode(event: Event, code: string) {
    event.preventDefault();
    if (this.solutionBusy()) return;
    if (!code.trim()) {
      this.solutionError.set('Introduce el código de acceso.');
      return;
    }
    void this.requestSolution(code.trim());
  }

  cancelSolutionRequest() {
    this.solutionRequest?.abort();
    this.solutionRequest = undefined;
    this.solutionBusy.set(false);
  }

  lockSolutions() {
    this.cancelSolutionRequest();
    this.solutionCode = '';
    this.solution.set(null);
    this.referenceDraft.set(null);
    this.solutionError.set('');
  }

  private async requestSolution(code: string) {
    const request = new AbortController();
    this.solutionRequest = request;
    this.solutionBusy.set(true);
    this.solutionError.set('');
    const dialog = this.accessDialog()?.nativeElement;
    try {
      const response = await fetch(`/api/soluciones/${this.active().id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: code }),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(6000)]),
      });
      const data = await response.json().catch(() => null);
      if (request.signal.aborted) return;
      if (response.status === 403) {
        this.solutionCode = '';
        this.referenceDraft.set(null);
        if (dialog && !dialog.open) dialog.showModal();
      }
      if (!response.ok || typeof data?.solution !== 'string') {
        this.solutionError.set(data?.error ?? 'No se pudo consultar la solución. Comprueba que la API está iniciada.');
        return;
      }
      this.solutionCode = code;
      this.solution.set(data.solution);
      if (dialog?.open) dialog.close();
    } catch {
      if (!request.signal.aborted) this.solutionError.set('No se pudo contactar con la API de soluciones. Vuelve a intentarlo.');
    } finally {
      if (this.solutionRequest === request) {
        this.solutionRequest = undefined;
        this.solutionBusy.set(false);
      }
    }
  }

  select(exercise: Exercise) {
    if (exercise === this.active()) return;
    this.runVersion++;
    this.active.set(exercise);
    this.openBlock.set(exercise.block);
    this.busy.set(false);
    this.result.set(null);
    this.error.set('');
    this.jsonView.set(false);
    this.showHint.set(false);
    this.cancelSolutionRequest();
    this.solution.set(null);
    this.referenceDraft.set(null);
    this.solutionError.set('');
    const editor = this.editor()?.nativeElement;
    if (editor) { editor.scrollTop = 0; editor.scrollLeft = 0; }
    this.syncEditor();
    saveStorage('prisma-lab-active', exercise.id);
  }

  step(offset: number) {
    const exercise = exercises[this.active().id - 1 + offset];
    if (exercise) this.select(exercise);
  }

  updateCode(code: string) {
    if (this.referenceDraft() !== null) {
      this.referenceDraft.set(code);
      return;
    }
    const drafts = { ...this.drafts(), [this.active().id]: code };
    this.drafts.set(drafts);
    saveStorage('prisma-lab-drafts', drafts);
  }

  syncEditor() {
    const editor = this.editor()?.nativeElement;
    const highlight = this.highlight()?.nativeElement;
    const gutter = this.gutter()?.nativeElement;
    if (editor && highlight && gutter) {
      highlight.scrollTop = gutter.scrollTop = editor.scrollTop;
      highlight.scrollLeft = editor.scrollLeft;
    }
  }

  keyEditor(event: KeyboardEvent) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void this.run();
    }
  }

  loadSolution() {
    const solution = this.solution();
    if (solution === null) return;
    this.referenceDraft.set(solution);
    this.solution.set(null);
    this.editor()?.nativeElement.focus();
  }

  async refreshStatus() {
    this.status.set('checking');
    try {
      const response = await fetch('/api/estado', { signal: AbortSignal.timeout(3500) });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!data.conectado) throw new Error();
      this.totals.set(data);
      this.status.set('connected');
    } catch { this.status.set('offline'); }
  }

  async run() {
    if (this.busy()) return;
    const source = this.code();
    if (/=\s*(?:await\s+)?\/\* tu código aquí \*\/\s*;/.test(source)) {
      this.error.set(`Completa la asignación de «${this.active().expected.variable}» antes de ejecutar.`);
      const editor = this.editor()?.nativeElement;
      const gapStart = source.indexOf(codeGap);
      editor?.focus();
      editor?.setSelectionRange(gapStart, gapStart + codeGap.length);
      return;
    }
    if (!source.replace(/^\s*\/\/[^\n]*$/gm, '').trim()) {
      this.error.set('Escribe una consulta antes de ejecutar. Si no sabes cómo empezar, abre la pista.');
      this.editor()?.nativeElement.focus();
      return;
    }
    const version = ++this.runVersion;
    this.busy.set(true);
    this.error.set('');
    this.result.set(null);
    this.jsonView.set(false);
    const start = performance.now();
    try {
      const value = await ejecutar(source);
      if (version !== this.runVersion) return;
      this.result.set({ value, ms: Math.round(performance.now() - start) });
      const id = this.active().id;
      if (!this.completed().includes(id)) {
        this.completed.update(ids => [...ids, id]);
        saveStorage('prisma-lab-completed', this.completed());
      }
    } catch (error) {
      if (version === this.runVersion) this.error.set((error as Error).message);
    } finally {
      if (version === this.runVersion) this.busy.set(false);
    }
  }

  async showData(model: 'departamento' | 'empleado' = 'departamento') {
    const dialog = this.dataDialog()?.nativeElement;
    if (dialog && !dialog.open) dialog.showModal();
    this.dataTab.set(model);
    this.dataTable.set(null);
    this.dataError.set('');
    const version = ++this.dataVersion;
    try {
      const value = await consulta(model, 'findMany', { orderBy: { id: 'asc' } });
      if (version === this.dataVersion) this.dataTable.set(makeTable(model, value));
    } catch (error) {
      if (version === this.dataVersion) this.dataError.set((error as Error).message);
    }
  }
}
