/**
 * Filtros de la consulta de trazabilidad (TraceabilityFilterDTO).
 */
export interface ConsultarTrazabilidadFilterEntity {
  nombreWorkflow: string;
  instancia?: string;
  /** Instancias hijas separadas por coma, se obtienen de getProcessInfo */
  instanciasHijas?: string;
  nombreTarea?: string;
  nombreAtributo?: string;
  valorAtributo?: string;
  userName?: string;
}
