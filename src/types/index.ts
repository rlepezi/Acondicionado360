// Todas las entidades incluyen tecnicoId para multi-tenant

export interface UserProfile {
  id: string
  tecnicoId: string
  email: string
  nombreComercial?: string
  ciudad?: string
  logoUrl?: string
  telefonoWhatsApp?: string
}

export interface Cliente {
  id: string
  tecnicoId: string
  nombre: string
  telefono: string
  correo: string
  direccion: string
  notas: string
  createdAt: Date
  updatedAt: Date
}

export interface Instalacion {
  id: string
  tecnicoId: string
  clienteId: string
  clienteNombre?: string
  marca: string
  modelo: string
  btu: string
  tipoEquipo: string // split, ventana, central, etc.
  fechaInstalacion: string
  mesesGarantia: number
  proximaMantencion: string // fechaInstalacion + 6 meses
  proveedor: string
  costoEquipo: number
  precioInstalacion: number
  fotos: string[]
  notas?: string
  createdAt: Date
  updatedAt: Date
}

export type TipoServicio = 'mantencion' | 'reparacion'

export interface Servicio {
  id: string
  tecnicoId: string
  clienteId: string
  clienteNombre?: string
  tipo: TipoServicio
  fecha: string
  descripcion: string
  costo: number
  insumosUsados?: string
  instalacionId?: string
  createdAt: Date
  updatedAt: Date
}

export interface InventarioItem {
  id: string
  tecnicoId: string
  nombre: string
  categoria: string
  stockActual: number
  stockMinimo: number
  proveedor: string
  costoUnitario: number
  unidad?: string
  createdAt: Date
  updatedAt: Date
}

export const BTU_OPTIONS = [9000, 12000, 18000, 21000, 24000] as const

export interface Producto {
  id: string
  tecnicoId: string
  nombre: string
  marca: string
  modelo: string
  btu: number
  tipo: string
  descripcion: string
  precioLista: number
  costo?: number
  stockDisponible?: number
  destacado: boolean
  visible: boolean
  imagenUrl?: string
  imagenPath?: string
  createdAt: Date
  updatedAt: Date
}

export type DescuentoTipoOferta = 'porcentaje' | 'monto'

export interface Oferta {
  id: string
  tecnicoId: string
  productoId: string
  titulo: string
  descripcion: string
  descuentoTipo: DescuentoTipoOferta
  descuentoValor: number
  precioFinal: number
  fechaInicio: Date
  fechaFin: Date
  activa: boolean
  createdAt: Date
  updatedAt: Date
}

/** Datos públicos del técnico (WhatsApp, nombre) para el sitio público */
export interface ConfigPublica {
  tecnicoId: string
  nombreComercial: string
  whatsapp: string
}
