import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterModule } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { LoginService } from '../login/login.service';
import { LoginEntity } from '../login/login.entity';
import { MessageUtil } from '../utils/message.util';
import { Constants } from '../utils/constants';
import { ConsultarTrazabilidadComponentInstanceService } from './consultartrazabilidad-component-instance.service';
import { ConsultarTrazabilidadService } from './consultartrazabilidad.service';
import { ConsultarTrazabilidadFilterEntity } from './consultartrazabilidadFilterEntity';
import {
  ConsultarTrazabilidadEntity,
  DetalleTareaTrazabilidadEntity,
  DocumentoTrazabilidadEntity,
  InformacionProcesoTrazabilidadEntity,
  ModeloTrazabilidadEntity,
} from './consultartrazabilidad.entity';

@Component({
  selector: 'ibpm-consultartrazabilidad',
  imports: [MatCardModule, RouterModule],
  templateUrl: './consultartrazabilidad.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './consultartrazabilidad.component.scss',
})
/**
 * Componente padre de Consultar Trazabilidad: mantiene el estado de la consulta
 * y realiza los llamados al backend (TraceabilityController).
 */
export class ConsultarTrazabilidadComponent {
  public loggedUser: LoginEntity | undefined;
  public mensaje: string = '';
  public workflowActual: string = '';

  /** Filtros de la última consulta (con la instancia e hijas resueltas por getProcessInfo). */
  public filtrosActuales: ConsultarTrazabilidadFilterEntity | undefined;

  public informacionProceso: InformacionProcesoTrazabilidadEntity | undefined;
  public tareas: ConsultarTrazabilidadEntity[] = [];
  public currentPage: number = 1;
  public numberOfPages: number = 0;

  public detalleTarea: DetalleTareaTrazabilidadEntity | undefined;
  public tareaDetalleSeleccionada: ConsultarTrazabilidadEntity | undefined;
  public detallePage: number = 1;
  public detalleNumberOfPages: number = 0;

  public documentos: DocumentoTrazabilidadEntity[] = [];
  public tituloDocumentos: string = '';
  public mostrarDocumentos: boolean = false;

  public modelo: ModeloTrazabilidadEntity | undefined;

  constructor(
    private consultarTrazabilidadService: ConsultarTrazabilidadService,
    private consultartrazabilidadComponentInstanceService: ConsultarTrazabilidadComponentInstanceService,
    private loginService: LoginService,
    public router: Router,
    private cookieService: CookieService,
  ) {}

  ngOnInit(): void {
    this.consultartrazabilidadComponentInstanceService.setInstance(this);
    this.loggedUser = this.loginService.getLoggedUser();
    // El proceso seleccionado en el constructor se propone como valor inicial del filtro
    this.workflowActual = this.cookieService.get('workflowActual');
  }

  private get userName(): string {
    return this.loggedUser?.user_name ?? '';
  }

  /**
   * Ejecuta la consulta: si hay instancia o atributo-valor obtiene primero la
   * información del proceso (y sus instancias hijas) y luego la primera página de tareas.
   */
  public buscarConsultarTrazabilidad(filtros: ConsultarTrazabilidadFilterEntity): void {
    this.limpiarResultados();
    if (!filtros.nombreWorkflow) {
      this.mensaje = Constants.ERR_TRAZABILIDAD_SIN_PROCESO;
      return;
    }
    const filtrosConsulta: ConsultarTrazabilidadFilterEntity = { ...filtros, userName: this.userName };
    const consultarProceso =
      !!filtrosConsulta.instancia || (!!filtrosConsulta.nombreAtributo && !!filtrosConsulta.valorAtributo);

    if (!consultarProceso) {
      this.filtrosActuales = filtrosConsulta;
      this.buscarTareas(1);
      return;
    }
    this.consultarTrazabilidadService.getProcessInfo(filtrosConsulta).subscribe({
      next: (response) => {
        this.informacionProceso = response.respuesta;
        this.filtrosActuales = {
          ...filtrosConsulta,
          instancia: response.respuesta.instancia,
          instanciasHijas: response.respuesta.instanciasHijas,
          valorAtributo: filtrosConsulta.valorAtributo || response.respuesta.valorAtributo,
        };
        this.buscarTareas(1);
      },
      error: (err) => {
        // Igual que en IceFaces: sin información del proceso se consultan las tareas con los filtros dados
        this.mensaje = MessageUtil.buildErrorMessageFsResponse(Constants.ERR_TRAZABILIDAD_PROCESO, err);
        this.filtrosActuales = filtrosConsulta;
        this.buscarTareas(1);
      },
    });
  }

  /**
   * Consulta una página de tareas con los filtros de la última consulta.
   */
  public buscarTareas(numeroPagina: number): void {
    if (!this.filtrosActuales) return;
    this.consultarTrazabilidadService.getTasks(this.filtrosActuales, numeroPagina).subscribe({
      next: (response) => {
        this.tareas = response.respuesta ?? [];
        this.currentPage = numeroPagina;
        this.numberOfPages = response.paginas ?? 1;
      },
      error: (err) => {
        this.tareas = [];
        this.numberOfPages = 0;
        this.mensaje = MessageUtil.buildErrorMessageFsResponse(Constants.ERR_TRAZABILIDAD_TAREAS, err);
      },
    });
  }

  public verDetalle(tarea: ConsultarTrazabilidadEntity, numeroPagina: number = 1): void {
    this.tareaDetalleSeleccionada = tarea;
    this.consultarTrazabilidadService.getTaskDetail(tarea, numeroPagina).subscribe({
      next: (response) => {
        this.detalleTarea = response.respuesta;
        this.detallePage = numeroPagina;
        this.detalleNumberOfPages = response.paginas ?? 0;
      },
      error: (err) => {
        this.detalleTarea = undefined;
        this.mensaje = MessageUtil.buildErrorMessageFsResponse(Constants.ERR_TRAZABILIDAD_DETALLE, err);
      },
    });
  }

  public cerrarDetalle(): void {
    this.detalleTarea = undefined;
    this.tareaDetalleSeleccionada = undefined;
  }

  public verExpedienteTarea(tarea: ConsultarTrazabilidadEntity): void {
    this.tituloDocumentos = `Documentos de la tarea ${tarea.nombre} - ${tarea.nombreLargoTarea ?? ''}`;
    this.consultarTrazabilidadService
      .getDocsTask(tarea.instancia, tarea.numeroTarea, this.userName)
      .subscribe(this.manejadorDocumentos());
  }

  /**
   * Documentos del proceso. El servicio existente requiere un número de tarea de la instancia,
   * se usa la primera tarea consultada de la instancia.
   */
  public verExpedienteProceso(): void {
    const instancia = this.informacionProceso?.instancia;
    const tarea = this.tareas.find((t) => t.instancia === instancia);
    if (!instancia || !tarea) {
      this.mensaje = 'El proceso no tiene documentos anexos';
      return;
    }
    this.tituloDocumentos = `Documentos del proceso - instancia ${instancia}`;
    this.consultarTrazabilidadService
      .getDocsWorkflow(instancia, tarea.numeroTarea, this.userName)
      .subscribe(this.manejadorDocumentos());
  }

  private manejadorDocumentos() {
    return {
      next: (response: { respuesta: DocumentoTrazabilidadEntity[] }) => {
        this.documentos = response.respuesta ?? [];
        this.mostrarDocumentos = true;
      },
      error: (err: any) => {
        this.documentos = [];
        this.mostrarDocumentos = false;
        this.mensaje = MessageUtil.buildErrorMessageFsResponse(Constants.ERR_TRAZABILIDAD_DOCUMENTOS, err);
      },
    };
  }

  public cerrarDocumentos(): void {
    this.mostrarDocumentos = false;
    this.documentos = [];
  }

  public verModelo(): void {
    if (!this.filtrosActuales?.nombreWorkflow) {
      this.mensaje = Constants.ERR_TRAZABILIDAD_SIN_PROCESO;
      return;
    }
    this.consultarTrazabilidadService
      .getModel(this.filtrosActuales.nombreWorkflow, this.informacionProceso?.instancia ?? '', this.userName)
      .subscribe({
        next: (response) => {
          this.modelo = response.respuesta;
          if (this.modelo?.abrirEnModelador) {
            // TODO: abrir el modelador BPMN con modelo.tareasResaltar cuando esté migrado a Angular
            this.mensaje = 'El modelo de este proceso se visualiza en el modelador';
          }
        },
        error: (err) => {
          this.modelo = undefined;
          this.mensaje = MessageUtil.buildErrorMessageFsResponse(Constants.ERR_TRAZABILIDAD_MODELO, err);
        },
      });
  }

  public cerrarModelo(): void {
    this.modelo = undefined;
  }

  /**
   * Abre la tarea en la bandeja (mostrarHerramienta), solo si es ejecutable.
   */
  public ejecutarTarea(tarea: ConsultarTrazabilidadEntity): void {
    if (!tarea.ejecutable) {
      this.mensaje = `La tarea ${tarea.nombre} no se puede ejecutar en su estado actual (${tarea.estado})`;
      return;
    }
    this.router.navigate([`/main-page/listarTareas/mostrarHerramienta/${tarea.instancia}/${tarea.numeroTarea}`]);
  }

  private limpiarResultados(): void {
    this.mensaje = '';
    this.informacionProceso = undefined;
    this.tareas = [];
    this.currentPage = 1;
    this.numberOfPages = 0;
    this.cerrarDetalle();
    this.cerrarDocumentos();
    this.cerrarModelo();
  }
}
