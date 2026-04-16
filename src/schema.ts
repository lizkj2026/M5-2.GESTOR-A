import { z } from 'zod';

export const AttachmentSchema = z.object({
  nombre: z.string(),
  tipo: z.string(),
});

export const MetadataSchema = z.object({
  source: z.enum(['email', 'formulario', 'telefono']),
  timestamp: z.string().datetime({ message: "Debe ser un formato UTC ISO 8601 completo" }),
  trace_id: z.string().min(1, "trace_id es obligatorio"),
  schema_version: z.string().default("1.0"),
});

export const SolicitudTramiteSchema = z.object({
  tipo_tramite: z.enum(['alta_autonomo', 'cambio_domicilio', 'certificado', 'baja_autonomo', 'consulta']),
  email_contacto: z.string().email("Email no válido"),
  nombre_cliente: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  resumen: z.string().max(500, "El resumen no puede exceder los 500 caracteres").optional(),
  prioridad: z.enum(['alta', 'media', 'baja']).default('media'),
  attachments: z.array(AttachmentSchema).default([]),
  metadata: MetadataSchema,
});
