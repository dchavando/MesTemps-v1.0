# Sistema de Gestión Clínica - TODO

## Base de datos y backend
- [x] Esquema: tabla patients (nombre, edad, sexo, CURP, dirección, contacto emergencia, antecedentes)
- [x] Esquema: tabla consultations (historial de consultas, diagnóstico CIE-10, notas, fecha)
- [x] Esquema: tabla vital_signs (signos vitales por consulta)
- [x] Esquema: tabla prescriptions (medicamento, dosis, frecuencia, duración, observaciones)
- [x] Esquema: tabla appointments (citas programadas, recordatorios, estado del paciente)
- [x] Migración SQL aplicada a la base de datos
- [x] Procedimientos tRPC: patients (CRUD + búsqueda por nombre/CURP/expediente)
- [x] Procedimientos tRPC: consultations (CRUD por paciente)
- [x] Procedimientos tRPC: vital_signs (CRUD por consulta)
- [x] Procedimientos tRPC: prescriptions (CRUD por paciente)
- [x] Procedimientos tRPC: appointments (CRUD + estados)
- [x] Procedimientos tRPC: dashboard stats (totales y métricas del día)
- [x] Roles de usuario: "Médico Familiar" y "Enfermera" en tabla users

## Frontend - Diseño y Layout
- [x] Paleta de colores médica profesional (azul marino, blanco, acentos verdes)
- [x] Tipografía y variables CSS globales
- [x] DashboardLayout con sidebar de navegación completo
- [x] Rutas configuradas en App.tsx

## Frontend - Módulos
- [x] Dashboard: estadísticas (total pacientes, consultas del día, prescripciones activas, seguimientos pendientes)
- [x] Módulo Pacientes: listado con búsqueda y filtros
- [x] Módulo Pacientes: formulario de registro (todos los campos obligatorios)
- [x] Módulo Pacientes: vista de detalle del paciente
- [x] Módulo Expediente: historial de consultas
- [x] Módulo Expediente: formulario de nueva consulta con diagnóstico CIE-10
- [x] Módulo Expediente: registro de signos vitales
- [x] Módulo Prescripciones: listado por paciente
- [x] Módulo Prescripciones: formulario de nueva prescripción
- [x] Módulo Seguimientos: citas programadas
- [x] Módulo Seguimientos: estados (activo, en tratamiento, alta)
- [x] Módulo Seguimientos: formulario de nueva cita/seguimiento
- [x] Perfil de usuario con rol visible

## Pruebas y calidad
- [x] Tests Vitest para procedimientos del backend (17 pruebas pasando)
- [x] Validación de formularios en frontend
- [x] Estados de carga y error en todos los módulos

## Publicación
- [x] Checkpoint guardado
- [x] Aplicación publicada y enlace entregado
