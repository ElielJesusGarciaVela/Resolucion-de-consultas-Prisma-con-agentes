export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export async function consulta(model: string, method: string, args?: unknown, signal?: AbortSignal): Promise<Json> {
  let response: Response;
  try {
    response = await fetch('/api/consulta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, method, args }),
      signal: signal ?? AbortSignal.timeout(6000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new Error('La API no respondió a tiempo. Comprueba la conexión con PostgreSQL.');
    }
    throw new Error('No se pudo conectar con la API local. Inicia la aplicación con npm start.');
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error || 'La API local no está disponible.');
  return body.data;
}

export async function ejecutar(source: string): Promise<Json> {
  // Solo se quitan las anotaciones. El código resultante se ejecuta en el sandbox.
  const { transpileSnippet, readWithoutArguments } = await import('./snippet');
  const code = transpileSnippet(source);
  // Las lecturas sin argumentos se pueden enviar tal cual a la API, sin evaluar código.
  const simpleRead = readWithoutArguments(code);
  if (simpleRead) return consulta(simpleRead.model, simpleRead.method);

  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.sandbox.add('allow-scripts');
    frame.hidden = true;
    frame.title = 'Entorno aislado de consultas';
    frame.src = new URL('runner.html', document.baseURI).href;
    const { port1, port2 } = new MessageChannel();
    const controller = new AbortController();
    let requests = 0;
    let connecting = false;
    let started = false;
    let timeout: ReturnType<typeof setTimeout>;
    function cleanup() {
      clearTimeout(timeout);
      controller.abort();
      window.removeEventListener('message', connect);
      port1.close();
      if (!connecting) port2.close();
      frame.remove();
    }
    function connect(event: MessageEvent) {
      if (connecting || event.source !== frame.contentWindow || event.origin !== 'null' ||
          event.data !== 'prisma-runner:available') return;
      frame.contentWindow?.postMessage('prisma-runner', '*', [port2]);
      connecting = true;
    }
    timeout = setTimeout(() => {
      cleanup();
      reject(new Error('El navegador no pudo iniciar el entorno de consultas. Abre Prisma Lab en una pestaña independiente, fuera de la vista previa del editor, y vuelve a intentar.'));
    }, 4500);

    port1.onmessage = async ({ data }) => {
      if (data.kind === 'ready' && !started) {
        started = true;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          cleanup();
          reject(new Error(requests
            ? 'La ejecución no terminó a tiempo. Comprueba la conexión con PostgreSQL y el código de la consulta.'
            : 'El código no terminó a tiempo. Comprueba si hay un bucle o una espera indefinida.'));
        }, 8500);
        port1.postMessage({ kind: 'run', code });
      } else if (data.kind === 'query' && started && ++requests <= 20) {
        const { requestId, model, method, args } = data;
        try {
          if (JSON.stringify(args)?.length > 22000) throw new Error('La consulta es demasiado grande.');
          const result = await consulta(model, method, args, controller.signal);
          port1.postMessage({ kind: 'reply', requestId, data: result });
        } catch (error) {
          port1.postMessage({ kind: 'reply', requestId, error: (error as Error).message });
        }
      } else if (data.kind === 'result' && started) {
        cleanup();
        try { resolve(JSON.parse(data.value)); } catch { reject(new Error('Resultado no válido.')); }
      } else if (data.kind === 'error') {
        cleanup();
        reject(new Error(data.error));
      }
    };
    window.addEventListener('message', connect);
    document.body.append(frame);
  });
}
