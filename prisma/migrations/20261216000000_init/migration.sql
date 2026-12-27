CREATE TABLE "departamento" (
    "id" SERIAL PRIMARY KEY,
    "nombre" VARCHAR(100) NOT NULL,
    "presupuesto" DOUBLE PRECISION NOT NULL CHECK ("presupuesto" >= 0),
    "gastos" DOUBLE PRECISION NOT NULL CHECK ("gastos" >= 0)
);

CREATE TABLE "empleado" (
    "id" SERIAL PRIMARY KEY,
    "nif" VARCHAR(9) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "apellido1" VARCHAR(100) NOT NULL,
    "apellido2" VARCHAR(100),
    "id_departamento" INTEGER
);

CREATE UNIQUE INDEX "empleado_nif_key" ON "empleado"("nif");
ALTER TABLE "empleado" ADD CONSTRAINT "empleado_id_departamento_fkey"
  FOREIGN KEY ("id_departamento") REFERENCES "departamento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'empleados_lectura') THEN
    CREATE ROLE empleados_lectura LOGIN PASSWORD 'empleados_lectura';
  END IF;
END
$$;
ALTER ROLE empleados_lectura SET default_transaction_read_only = on;
ALTER ROLE empleados_lectura SET statement_timeout = '2s';
GRANT USAGE ON SCHEMA public TO empleados_lectura;
GRANT SELECT ON "departamento", "empleado" TO empleados_lectura;
