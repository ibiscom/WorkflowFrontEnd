import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FsResponseEntity } from '../entities/backend/fs-response.entity';
import { environment } from '../../environments/environment';
import {
  ConsultarTrazabilidadEntity,
  DetalleTareaTrazabilidadEntity,
  DocumentoTrazabilidadEntity,
  InformacionProcesoTrazabilidadEntity,
  ModeloTrazabilidadEntity,
  ParametroTrazabilidadEntity,
} from './consultartrazabilidad.entity';
import { ConsultarTrazabilidadFilterEntity } from './consultartrazabilidadFilterEntity';

@Injectable({
  providedIn: 'root',
})
/**
 * Servicio de la pantalla Consultar Trazabilidad.
 * Usa /traceability (TraceabilityController) y reutiliza los servicios
 * existentes para las listas de selección y los documentos.
 */
export class ConsultarTrazabilidadService {
  constructor(private http: HttpClient) {}

  /**
   * Lista de procesos (nombre - nombre largo).
   */
  public getWorkflowsName(incluirSeleccione: boolean): Observable<FsResponseEntity<ParametroTrazabilidadEntity[]>> {
    return this.http.get<FsResponseEntity<ParametroTrazabilidadEntity[]>>(
      environment.workflowApiUrl + `/workflow/getWorkflowsName?incluirSeleccione=${incluirSeleccione}`,
    );
  }

  /**
   * Lista de tareas del proceso.
   */
  public getTasksName(workflowName: string, incluirSeleccione: boolean): Observable<FsResponseEntity<ParametroTrazabilidadEntity[]>> {
    return this.http.get<FsResponseEntity<ParametroTrazabilidadEntity[]>>(
      environment.workflowApiUrl +
        `/task/getTasksName?workflowName=${encodeURIComponent(workflowName)}&incluirSeleccione=${incluirSeleccione}`,
    );
  }

  /**
   * Lista de atributos del objeto del proceso.
   */
  public getAtributesName(workflowName: string, incluirSeleccione: boolean): Observable<FsResponseEntity<ParametroTrazabilidadEntity[]>> {
    return this.http.get<FsResponseEntity<ParametroTrazabilidadEntity[]>>(
      environment.workflowApiUrl +
        `/WObject/getAtributesName?workflowName=${encodeURIComponent(workflowName)}&incluirSeleccione=${incluirSeleccione}`,
    );
  }

  /**
   * Información de la instancia del proceso (por instancia o por atributo-valor).
   */
  public getProcessInfo(filtros: ConsultarTrazabilidadFilterEntity): Observable<FsResponseEntity<InformacionProcesoTrazabilidadEntity>> {
    return this.http.post<FsResponseEntity<InformacionProcesoTrazabilidadEntity>>(
      environment.workflowApiUrl + `/traceability/getProcessInfo`,
      filtros,
    );
  }

  /**
   * Tareas del proceso paginadas (10 por página); el total de páginas llega en 'paginas'.
   */
  public getTasks(filtros: ConsultarTrazabilidadFilterEntity, numeroPagina: number): Observable<FsResponseEntity<ConsultarTrazabilidadEntity[]>> {
    return this.http.post<FsResponseEntity<ConsultarTrazabilidadEntity[]>>(
      environment.workflowApiUrl + `/traceability/getTasks?numeroPagina=${numeroPagina}`,
      filtros,
    );
  }

  /**
   * Detalle histórico de una tarea (paginado de a 10).
   */
  public getTaskDetail(tarea: ConsultarTrazabilidadEntity, numeroPagina: number): Observable<FsResponseEntity<DetalleTareaTrazabilidadEntity>> {
    return this.http.get<FsResponseEntity<DetalleTareaTrazabilidadEntity>>(
      environment.workflowApiUrl +
        `/traceability/getTaskDetail?nombreWorkflow=${encodeURIComponent(tarea.nombreWorkflow)}` +
        `&instancia=${encodeURIComponent(tarea.instancia)}&nombreTarea=${encodeURIComponent(tarea.nombre)}` +
        `&numeroTarea=${encodeURIComponent(tarea.numeroTarea)}&numeroPagina=${numeroPagina}`,
    );
  }

  /**
   * Modelo BPMN del proceso con las tareas de la instancia resaltadas.
   */
  public getModel(nombreWorkflow: string, instancia: string, userName: string, tareaActual?: string): Observable<FsResponseEntity<ModeloTrazabilidadEntity>> {
    let url =
      environment.workflowApiUrl +
      `/traceability/getModel?nombreWorkflow=${encodeURIComponent(nombreWorkflow)}` +
      `&userName=${encodeURIComponent(userName)}`;
    if (instancia) url += `&instancia=${encodeURIComponent(instancia)}`;
    if (tareaActual) url += `&tareaActual=${encodeURIComponent(tareaActual)}`;
    return this.http.get<FsResponseEntity<ModeloTrazabilidadEntity>>(url);
  }

  /**
   * Documentos (expediente) de una tarea.
   */
  public getDocsTask(idInstanciaWF: string, numeroTarea: string, user: string): Observable<FsResponseEntity<DocumentoTrazabilidadEntity[]>> {
    return this.http.get<FsResponseEntity<DocumentoTrazabilidadEntity[]>>(
      environment.workflowApiUrl +
        `/taskList/getDocsTask?idInstanciaWF=${encodeURIComponent(idInstanciaWF)}` +
        `&numeroTarea=${encodeURIComponent(numeroTarea)}&user=${encodeURIComponent(user)}`,
    );
  }

  /**
   * Documentos (expediente) del proceso. El backend necesita un número de tarea de la instancia.
   */
  public getDocsWorkflow(idInstanciaWF: string, numeroTarea: string, user: string): Observable<FsResponseEntity<DocumentoTrazabilidadEntity[]>> {
    return this.http.get<FsResponseEntity<DocumentoTrazabilidadEntity[]>>(
      environment.workflowApiUrl +
        `/taskList/getDocsWorkflow?idInstanciaWF=${encodeURIComponent(idInstanciaWF)}` +
        `&numeroTarea=${encodeURIComponent(numeroTarea)}&user=${encodeURIComponent(user)}`,
    );
  }
}
