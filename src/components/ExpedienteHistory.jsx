import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, ArrowRight, MessageSquare, AlertTriangle } from 'lucide-react';
import { AREAS, AREA_COLORS } from '../utils/constants';
import apiService from '../services/api';

export function ExpedienteHistory({ expediente, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const isDestruccion = expediente.estado === "DESTRUCCION";

  useEffect(() => {
    loadHistory();
  }, [expediente._id]);

  const loadHistory = async () => {
    try {
      const data = await apiService.getExpedienteHistory(expediente._id);
      setHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusLabel = (estado) => {
    if (estado === "DESTRUCCION") return "En destrucción";

    const labels = {
      'pendiente': 'Pendiente',
      'en_proceso': 'En Proceso',
      'resuelto': 'Resuelto'
    };
    return labels[estado] || estado;
  };

  const getPriorityLabel = (prioridad) => {
    const labels = {
      'baja': 'Baja',
      'media': 'Media',
      'alta': 'Alta'
    };
    return labels[prioridad] || prioridad;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden
        ${isDestruccion ? "border-2 border-red-500" : ""}`}>

        {/* HEADER */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{expediente.nombre}</h2>
            <p className="text-gray-600">Expediente Nº {expediente.numero}</p>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* 🔥 ALERTA DESTRUCCIÓN */}
        {isDestruccion && (
          <div className="bg-red-100 text-red-700 px-6 py-3 flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-5 h-5" />
            Este expediente está en DESTRUCCIÓN (solo lectura)
          </div>
        )}

        <div className="p-6 overflow-y-auto max-h-[70vh]">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* INFO */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Información</h3>

              <div className="space-y-3 text-sm">

                <div>
                  <span className="font-medium">Área:</span>
                  <span className={`ml-2 px-2 py-1 rounded ${AREA_COLORS[expediente.areaActual]}`}>
                    {AREAS[expediente.areaActual]}
                  </span>
                </div>

                <div>
                  <span className="font-medium">Estado:</span>
                  <span className={`ml-2 ${isDestruccion ? "text-red-600 font-bold" : ""}`}>
                    {getStatusLabel(expediente.estado)}
                  </span>
                </div>

                <div>
                  <span className="font-medium">Prioridad:</span>
                  <span className="ml-2">{getPriorityLabel(expediente.prioridad)}</span>
                </div>

                <div>
                  <span className="font-medium">Usuario:</span>
                  <span className="ml-2">
                    {expediente.userId?.name || 'Desconocido'}
                  </span>
                </div>

                <div>
                  <span className="font-medium">Creado por:</span>
                  <span className="ml-2">
                    {expediente.createdBy?.name || 'Desconocido'}
                  </span>
                </div>

                <div>
                  <span className="font-medium">Fecha:</span>
                  <span className="ml-2">
                    {expediente.fechaCreacion} {expediente.horaCreacion}
                  </span>
                </div>

                <div>
                  <span className="font-medium">Transferencias:</span>
                  <span className="ml-2">{history.length}</span>
                </div>

              </div>

              {/* 🔥 MOSTRAR MOTIVO SI EXISTE */}
              {isDestruccion && expediente.motivoDestruccion && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                  <span className="font-medium text-red-700">Motivo:</span>
                  <p className="text-sm mt-1">{expediente.motivoDestruccion}</p>
                </div>
              )}

            </div>

            {/* HISTORIAL */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold mb-4">Historial</h3>

              {loading ? (
                <div className="text-center py-6">Cargando...</div>
              ) : history.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>No hay historial</p>

                  {isDestruccion && (
                    <p className="text-red-500 mt-2">
                      Este expediente fue enviado a destrucción
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">

                  {history.map((record, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded">

                      <div className="flex justify-between mb-2">

                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 text-xs rounded ${AREA_COLORS[record.from_area]}`}>
                            {AREAS[record.from_area]}
                          </span>

                          <ArrowRight className="w-4 h-4 text-gray-400" />

                          <span className={`px-2 py-1 text-xs rounded ${AREA_COLORS[record.to_area]}`}>
                            {AREAS[record.to_area]}
                          </span>
                        </div>

                        <div className="text-xs text-gray-500">
                          {formatDate(record.created_at)} {formatTime(record.created_at)}
                        </div>

                      </div>

                      <div className="text-sm">
                        <p><b>De:</b> {record.from_user?.name}</p>
                        <p><b>A:</b> {record.to_user?.name}</p>
                      </div>

                      {record.observaciones && (
                        <div className="mt-2 text-sm text-gray-600 border-l-4 border-blue-400 pl-2">
                          {record.observaciones}
                        </div>
                      )}

                      {/* 🔥 DESTACAR SI ES DESTRUCCIÓN */}
                      {record.to_area === "destruccion" && (
                        <div className="mt-2 text-red-600 text-sm font-semibold">
                          ⚠ Enviado a destrucción
                        </div>
                      )}

                    </div>
                  ))}

                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}