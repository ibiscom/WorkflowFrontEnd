export interface FsResponseEntity<T> {
  codigo: number;
  mensaje: string;
  paginas?: number;
  respuesta: T;
}
