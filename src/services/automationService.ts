import { SolicitudTramiteSchema } from '../schema';
import { SolicitudTramite, ValidationResult, Ticket } from '../types';
import { detectSensitiveCase, generateMissingDataEmail } from './geminiService';

export async function processSolicitud(input: any, existingTicket?: Ticket): Promise<{ result: ValidationResult; ticket: Ticket }> {
  const retryCount = existingTicket ? existingTicket.retryCount : 0;
  const history = existingTicket ? [...existingTicket.history] : [];
  
  // 1. Basic Validation with Zod
  const validation = SolicitudTramiteSchema.safeParse(input);
  
  let isValid = validation.success;
  let errors: string[] = [];
  let missingFields: string[] = [];
  
  if (!validation.success) {
    errors = validation.error.issues.map(e => `${e.path.join('.')}: ${e.message}`);
    // Identify missing fields (those that are required but null/empty)
    missingFields = validation.error.issues
      .filter(e => e.code === 'invalid_type' || e.code === 'too_small' || e.message.includes('obligatorio'))
      .map(e => e.path.join('.'));
  }

  // 2. Sensitive Case Detection (AI)
  const sensitivity = await detectSensitiveCase(input.tipo_tramite, input.resumen);
  
  // 3. Determine Status
  let status: Ticket['status'] = 'OK';
  
  if (sensitivity.isSensitive) {
    status = 'CASO_SENSIBLE';
  } else if (!isValid) {
    if (retryCount >= 2) {
      status = 'REVISION_HUMANA';
    } else {
      status = 'DATOS_FALTANTES';
    }
  }

  const result: ValidationResult = {
    isValid,
    errors,
    missingFields,
    isSensitive: sensitivity.isSensitive,
    sensitivityReason: sensitivity.reason,
    data: isValid ? validation.data as SolicitudTramite : undefined,
    retryCount
  };

  // 4. Update/Create Ticket
  const ticket: Ticket = {
    id: input.metadata?.trace_id || existingTicket?.id || Math.random().toString(36).substring(7),
    solicitud: input,
    status,
    retryCount: status === 'DATOS_FALTANTES' ? retryCount + 1 : retryCount,
    history: [
      ...history,
      `[${new Date().toISOString()}] Procesado. Estado: ${status}. Reintentos: ${retryCount}`
    ],
    lastUpdate: new Date().toISOString()
  };

  // If missing data and not escalated, generate email
  if (status === 'DATOS_FALTANTES') {
    const emailBody = await generateMissingDataEmail(input.nombre_cliente, missingFields, input.tipo_tramite);
    ticket.history.push(`[${new Date().toISOString()}] Email enviado: ${emailBody.substring(0, 50)}...`);
  }

  return { result, ticket };
}
