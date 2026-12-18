/**
 * Tarea de la trazabilidad de un proceso (TraceabilityTaskDTO).
 */
export interface ConsultarTrazabilidadEntity {
  instancia: string;
  idObjeto: string;
  numeroTarea: string;
  nombre: string;
  nombreLargoTarea: string;
  nombreWorkflow: string;
  nombreLargoWorkflow: string;
  estado: string;
  fechaAsignacion: string;
  fechaEjecucion: string;
  fechaTerminacion: string;
  fechaVencimiento: string;
  responsable: string;
  alarma: string;
  /** ROJO, AMARILLO o VERDE */
  oportunidad: string;
  pasoTarea: string;
  tipo: string;
  ejecutable: boolean;
}

/**
 * Información de la instancia del proceso (TraceabilityProcessDTO).
 */
export interface InformacionProcesoTrazabilidadEntity {
  instancia: string;
  nombreWorkflow: string;
  nombreLargo: string;
  estado: string;
  simulacion: string;
  fechaInicio: string;
  fechaTerminacion: string;
  instanciaPadre: string;
  instanciasHijas: string;
  observaciones: string;
  porcentaje: string;
  usuario: string;
  valorAtributo: string;
  tieneDocumentos: boolean;
}

/**
 * Detalle histórico de una tarea (TraceabilityTaskDetailDTO).
 * Los datos son HisDatosTareaBean serializados tal cual por el backend.
 */
export interface DetalleTareaTrazabilidadEntity {
  proceso: string;
  tarea: string;
  instancia: string;
  datos: Record<string, any>[];
}

/**
 * Modelo BPMN del proceso con las tareas resaltadas (TraceabilityModelDTO).
 */
export interface ModeloTrazabilidadEntity {
  imagen: string;
  abrirEnModelador: boolean;
  tareasResaltar: Record<string, string>;
}

/**
 * Documento del expediente (DocumentTypeDTO de /taskList/getDocsTask y getDocsWorkflow).
 */
export interface DocumentoTrazabilidadEntity {
  idSerie: string;
  nombreSerie: string;
  tipoDocumento: string;
  obligatorio: string;
  editableTarea: string;
  idExpediente: string;
  nombreExpediente: string;
  idDocumento: string;
  nombreDocumento: string;
  cargado: string;
  loaded: boolean;
  editable: boolean;
}

/**
 * Elemento de lista de selección (ParameterDTO).
 */
export interface ParametroTrazabilidadEntity {
  code: string;
  name: string;
}
