import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { ConsultarTrazabilidadComponent } from '../consultartrazabilidad.component';
import { FiltrosBusquedaConsultarTrazabilidadComponent } from '../filtros-busqueda-consultartrazabilidad/filtros-busqueda-consultartrazabilidad.component';
import {
  ConsultarTrazabilidadEntity,
  InformacionProcesoTrazabilidadEntity,
} from '../consultartrazabilidad.entity';

@Component({
  selector: 'ibpm-listado-consultartrazabilidad',
  imports: [MatTableModule, FiltrosBusquedaConsultarTrazabilidadComponent],
  templateUrl: './listado-consultartrazabilidad.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './listado-consultartrazabilidad.component.scss',
})
/**
 * Listado de Consultar Trazabilidad: información del proceso, tareas paginadas
 * y paneles de detalle, expediente y modelo. El estado vive en el componente padre.
 */
export class ListadoConsultarTrazabilidadComponent {
  constructor(public parent: ConsultarTrazabilidadComponent) {}

  get tareas(): ConsultarTrazabilidadEntity[] {
    return this.parent.tareas;
  }

  get mostrarResultados(): boolean {
    return this.parent.tareas.length > 0;
  }

  get informacionProceso(): InformacionProcesoTrazabilidadEntity | undefined {
    return this.parent.informacionProceso;
  }

  get mostrarInformacionProceso(): boolean {
    return !!this.parent.informacionProceso;
  }

  get currentPage(): number {
    return this.parent.currentPage;
  }

  get numberOfPages(): number {
    return this.parent.numberOfPages;
  }

  public ejecutarTarea(tarea: ConsultarTrazabilidadEntity): void {
    this.parent.ejecutarTarea(tarea);
  }

  public verExpedienteTarea(tarea: ConsultarTrazabilidadEntity): void {
    this.parent.verExpedienteTarea(tarea);
  }

  public verDetalle(tarea: ConsultarTrazabilidadEntity): void {
    this.parent.verDetalle(tarea, 1);
  }

  public previousPage(): void {
    if (this.parent.currentPage > 1) {
      this.parent.buscarTareas(this.parent.currentPage - 1);
    }
  }

  public nextPage(): void {
    if (this.parent.currentPage < this.parent.numberOfPages) {
      this.parent.buscarTareas(this.parent.currentPage + 1);
    }
  }

  public previousDetallePage(): void {
    if (this.parent.tareaDetalleSeleccionada && this.parent.detallePage > 1) {
      this.parent.verDetalle(this.parent.tareaDetalleSeleccionada, this.parent.detallePage - 1);
    }
  }

  public nextDetallePage(): void {
    if (this.parent.tareaDetalleSeleccionada && this.parent.detallePage < this.parent.detalleNumberOfPages) {
      this.parent.verDetalle(this.parent.tareaDetalleSeleccionada, this.parent.detallePage + 1);
    }
  }

  /** Columnas del detalle: las propiedades de HisDatosTareaBean que llegan del backend. */
  get columnasDetalle(): string[] {
    const datos = this.parent.detalleTarea?.datos ?? [];
    return datos.length > 0 ? Object.keys(datos[0]) : [];
  }
}
