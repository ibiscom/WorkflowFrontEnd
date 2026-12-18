import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConsultarTrazabilidadComponent } from '../consultartrazabilidad.component';
import { ConsultarTrazabilidadService } from '../consultartrazabilidad.service';
import { ParametroTrazabilidadEntity } from '../consultartrazabilidad.entity';
import { MessageUtil } from '../../utils/message.util';
import { Constants } from '../../utils/constants';

@Component({
  selector: 'ibpm-filtros-busqueda-consultartrazabilidad',
  imports: [FormsModule],
  templateUrl: './filtros-busqueda-consultartrazabilidad.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './filtros-busqueda-consultartrazabilidad.component.scss',
})
/**
 * Filtros de Consultar Trazabilidad: proceso, instancia, tarea, atributo y valor del atributo.
 */
export class FiltrosBusquedaConsultarTrazabilidadComponent {
  @Input() public uc?: ConsultarTrazabilidadComponent;

  public procesosList: ParametroTrazabilidadEntity[] = [];
  public tareasList: ParametroTrazabilidadEntity[] = [];
  public atributosList: ParametroTrazabilidadEntity[] = [];

  public nombreWorkflowF: string = '';
  public instanciaF: string = '';
  public nombreTareaF: string = '';
  public atributoF: string = '';
  public valorAtributoF: string = '';

  constructor(private consultarTrazabilidadService: ConsultarTrazabilidadService) {}

  ngOnInit(): void {
    this.cargarProcesos();
  }

  private cargarProcesos(): void {
    this.consultarTrazabilidadService.getWorkflowsName(false).subscribe({
      next: (response) => {
        this.procesosList = response.respuesta ?? [];
        // Se preselecciona el proceso actual del constructor, si existe
        const actual = this.uc?.workflowActual ?? '';
        if (actual && this.procesosList.some((p) => p.code === actual)) {
          this.nombreWorkflowF = actual;
          this.onProcesoChange(actual);
        }
      },
      error: (err) => this.mostrarError(err),
    });
  }

  public onProcesoChange(nombreWorkflow: string): void {
    this.nombreWorkflowF = nombreWorkflow;
    this.nombreTareaF = '';
    this.atributoF = '';
    this.valorAtributoF = '';
    this.instanciaF = '';
    this.tareasList = [];
    this.atributosList = [];
    if (!nombreWorkflow) return;

    this.consultarTrazabilidadService.getTasksName(nombreWorkflow, false).subscribe({
      next: (response) => (this.tareasList = response.respuesta ?? []),
      error: (err) => this.mostrarError(err),
    });
    this.consultarTrazabilidadService.getAtributesName(nombreWorkflow, false).subscribe({
      next: (response) => (this.atributosList = response.respuesta ?? []),
      // Un proceso sin atributos responde 400: no se considera error para el usuario
      error: () => (this.atributosList = []),
    });
  }

  public onAtributoChange(atributo: string): void {
    this.atributoF = atributo;
    this.valorAtributoF = '';
  }

  public search(): void {
    this.uc?.buscarConsultarTrazabilidad({
      nombreWorkflow: this.nombreWorkflowF,
      instancia: this.instanciaF?.trim(),
      nombreTarea: this.nombreTareaF,
      nombreAtributo: this.atributoF,
      valorAtributo: this.valorAtributoF?.trim(),
    });
  }

  private mostrarError(err: any): void {
    if (this.uc) {
      this.uc.mensaje = MessageUtil.buildErrorMessageFsResponse(Constants.ERR_TRAZABILIDAD_LISTAS, err);
    }
  }
}
