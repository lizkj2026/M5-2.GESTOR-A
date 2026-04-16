import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  AlertTriangle, 
  Send, 
  History, 
  FileText, 
  Mail, 
  Clock,
  RefreshCw,
  Search,
  Plus
} from 'lucide-react';
import { cn } from './lib/utils';
import { Ticket, ValidationResult } from './types';
import { processSolicitud } from './services/automationService';

const EXAMPLES = {
  OK: {
    tipo_tramite: "alta_autonomo",
    email_contacto: "pedro@email.com",
    nombre_cliente: "Pedro Pérez",
    prioridad: "alta",
    metadata: {
      source: "email",
      trace_id: "abc-123",
      timestamp: new Date().toISOString(),
      schema_version: "1.0"
    }
  },
  MISSING: {
    tipo_tramite: "certificado",
    email_contacto: "ana@email.com",
    nombre_cliente: "",
    metadata: {
      source: "formulario",
      timestamp: new Date().toISOString(),
      schema_version: "1.0"
    }
  },
  SENSITIVE: {
    tipo_tramite: "baja_autonomo",
    resumen: "Cierro el negocio por quiebra urgente",
    prioridad: "alta",
    email_contacto: "juan@email.com",
    nombre_cliente: "Juan García",
    metadata: {
      source: "email",
      trace_id: "xyz-789",
      timestamp: new Date().toISOString(),
      schema_version: "1.0"
    }
  }
};

export default function App() {
  const [jsonInput, setJsonInput] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTicket = tickets.find(t => t.id === selectedTicketId);

  const handleProcess = async (input?: any) => {
    setIsProcessing(true);
    setError(null);
    try {
      const data = input || JSON.parse(jsonInput);
      const existingTicket = tickets.find(t => t.id === data.metadata?.trace_id);
      
      const { ticket } = await processSolicitud(data, existingTicket);
      
      setTickets(prev => {
        const index = prev.findIndex(t => t.id === ticket.id);
        if (index >= 0) {
          const newTickets = [...prev];
          newTickets[index] = ticket;
          return newTickets;
        }
        return [ticket, ...prev];
      });
      
      setSelectedTicketId(ticket.id);
      if (!input) setJsonInput('');
    } catch (e) {
      setError('JSON inválido o error en el procesamiento');
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const loadExample = (key: keyof typeof EXAMPLES) => {
    setJsonInput(JSON.stringify(EXAMPLES[key], null, 2));
  };

  const getStatusIcon = (status: Ticket['status']) => {
    switch (status) {
      case 'OK': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'DATOS_FALTANTES': return <AlertCircle className="w-5 h-5 text-amber-500" />;
      case 'REVISION_HUMANA': return <UserCheck className="w-5 h-5 text-blue-500" />;
      case 'CASO_SENSIBLE': return <AlertTriangle className="w-5 h-5 text-rose-500" />;
    }
  };

  const getStatusBadge = (status: Ticket['status']) => {
    const base = "px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1";
    switch (status) {
      case 'OK': return <span className={cn(base, "bg-emerald-100 text-emerald-700")}><CheckCircle2 className="w-3 h-3" /> Procesado</span>;
      case 'DATOS_FALTANTES': return <span className={cn(base, "bg-amber-100 text-amber-700")}><AlertCircle className="w-3 h-3" /> Datos Faltantes</span>;
      case 'REVISION_HUMANA': return <span className={cn(base, "bg-blue-100 text-blue-700")}><UserCheck className="w-3 h-3" /> Revisión Humana</span>;
      case 'CASO_SENSIBLE': return <span className={cn(base, "bg-rose-100 text-rose-700")}><AlertTriangle className="w-3 h-3" /> Sensible</span>;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-bottom border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 px-2 py-1 rounded-lg">
              <span className="text-white font-black text-sm tracking-tighter">LIJ</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">Gestoría Automática</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-500 flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Input & Examples */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4" /> Nueva Solicitud
            </h2>
            <div className="space-y-4">
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Pega aquí el JSON de la solicitud..."
                className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
              <button
                onClick={() => handleProcess()}
                disabled={isProcessing || !jsonInput}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-100"
              >
                {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                Procesar Solicitud
              </button>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Ejemplos de Prueba</h2>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => loadExample('OK')} className="text-left px-4 py-2 rounded-lg hover:bg-slate-50 text-sm border border-slate-100 transition-colors flex items-center justify-between group">
                <span>Caso OK</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button onClick={() => loadExample('MISSING')} className="text-left px-4 py-2 rounded-lg hover:bg-slate-50 text-sm border border-slate-100 transition-colors flex items-center justify-between group">
                <span>Faltan Datos</span>
                <AlertCircle className="w-4 h-4 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button onClick={() => loadExample('SENSITIVE')} className="text-left px-4 py-2 rounded-lg hover:bg-slate-50 text-sm border border-slate-100 transition-colors flex items-center justify-between group">
                <span>Caso Sensible</span>
                <AlertTriangle className="w-4 h-4 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </section>
        </div>

        {/* Middle Column: Tickets List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Tickets Recientes</h2>
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{tickets.length}</span>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-200px)] pr-2 custom-scrollbar">
            {tickets.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
                <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No hay tickets procesados</p>
              </div>
            ) : (
              tickets.map((ticket) => (
                <motion.div
                  layoutId={ticket.id}
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={cn(
                    "p-4 rounded-2xl border cursor-pointer transition-all",
                    selectedTicketId === ticket.id 
                      ? "bg-white border-indigo-500 shadow-md ring-1 ring-indigo-500" 
                      : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(ticket.status)}
                      <span className="font-bold text-sm truncate max-w-[120px]">
                        {ticket.solicitud.nombre_cliente || 'Sin nombre'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{ticket.id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 capitalize">
                      {ticket.solicitud.tipo_tramite?.replace('_', ' ')}
                    </span>
                    {getStatusBadge(ticket.status)}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Detail View */}
        <div className="lg:col-span-4">
          <AnimatePresence mode="wait">
            {selectedTicket ? (
              <motion.div
                key={selectedTicket.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-24"
              >
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Detalle del Ticket</h3>
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400 mb-1 uppercase tracking-tighter">Cliente</p>
                      <p className="font-semibold">{selectedTicket.solicitud.nombre_cliente || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 mb-1 uppercase tracking-tighter">Email</p>
                      <p className="font-semibold">{selectedTicket.solicitud.email_contacto || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Content */}
                  {selectedTicket.solicitud.resumen && (
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                        <FileText className="w-3 h-3" /> Resumen
                      </h4>
                      <p className="text-sm bg-slate-50 p-3 rounded-xl italic text-slate-700 border border-slate-100">
                        "{selectedTicket.solicitud.resumen}"
                      </p>
                    </div>
                  )}

                  {/* History */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-1">
                      <History className="w-3 h-3" /> Historial de Acciones
                    </h4>
                    <div className="space-y-3">
                      {selectedTicket.history.map((log, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5" />
                            {i !== selectedTicket.history.length - 1 && <div className="w-px h-full bg-slate-100 my-1" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {log.includes('Email enviado') ? (
                                <span className="flex items-start gap-1">
                                  <Mail className="w-3 h-3 mt-0.5 text-indigo-500 shrink-0" />
                                  <span className="text-indigo-600 font-medium italic">{log}</span>
                                </span>
                              ) : log}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  {selectedTicket.status === 'DATOS_FALTANTES' && (
                    <div className="pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => handleProcess(selectedTicket.solicitud)}
                        className="w-full py-2 bg-amber-50 text-amber-700 rounded-xl text-sm font-bold border border-amber-200 hover:bg-amber-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" /> Reintentar Validación
                      </button>
                      <p className="text-[10px] text-slate-400 text-center mt-2">
                        Intento {selectedTicket.retryCount} de 2
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 py-24 bg-white rounded-2xl border border-dashed border-slate-200">
                <div className="bg-slate-50 p-4 rounded-full">
                  <FileText className="w-8 h-8 text-slate-200" />
                </div>
                <p className="text-sm font-medium">Selecciona un ticket para ver detalles</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
