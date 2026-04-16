export type TipoTramite = 'alta_autonomo' | 'cambio_domicilio' | 'certificado' | 'baja_autonomo' | 'consulta';
export type Prioridad = 'alta' | 'media' | 'baja';
export type Source = 'email' | 'formulario' | 'telefono';

export interface Attachment {
  nombre: string;
  tipo: string;
}

export interface Metadata {
  source: Source;
  timestamp: string;
  trace_id: string;
  schema_version: string;
}

export interface SolicitudTramite {
  tipo_tramite: TipoTramite;
  email_contacto: string;
  nombre_cliente: string;
  resumen?: string;
  prioridad: Prioridad;
  attachments: Attachment[];
  metadata: Metadata;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  missingFields: string[];
  isSensitive: boolean;
  sensitivityReason?: string;
  data?: SolicitudTramite;
  retryCount: number;
}

export interface Ticket {
  id: string;
  solicitud: Partial<SolicitudTramite>;
  status: 'OK' | 'DATOS_FALTANTES' | 'REVISION_HUMANA' | 'CASO_SENSIBLE';
  retryCount: number;
  history: string[];
  lastUpdate: string;
}
