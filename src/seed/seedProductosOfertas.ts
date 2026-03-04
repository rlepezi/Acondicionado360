import { setConfigPublica } from '../services/configPublica'
import { createProducto } from '../services/productos'
import type { ProductoCreate } from '../services/productos'
import { createOferta } from '../services/ofertas'
import { startOfDay } from '../utils/dates'

/**
 * Seed de productos y ofertas para que el Home público no quede vacío.
 * Crea: config_publica, 2 productos visibles (12k y 18k BTU), 1 destacado,
 * 1 oferta activa vigente 30 días, 1 oferta expirada.
 * Ejecutar con el técnico logueado (tecnicoId = uid).
 */
export async function seedProductosOfertas(tecnicoId: string): Promise<void> {
  const whatsapp = import.meta.env.VITE_WHATSAPP_NUMERO || '56912345678'
  const nombreComercial = 'ClimaPro'

  await setConfigPublica(tecnicoId, { nombreComercial, whatsapp })

  const id1 = await createProducto(tecnicoId, {
    nombre: 'Split Inverter 12.000 BTU',
    marca: 'Daikin',
    modelo: 'FTKC35',
    btu: 12000,
    tipo: 'split muro',
    descripcion: 'Equipo inverter, eficiencia A++. Incluye instalación básica.',
    precioLista: 450000,
    costo: 280000,
    destacado: true,
    visible: true,
    imagenUrl: '/imagenes/productos/placeholder.svg',
  } as ProductoCreate)

  const id2 = await createProducto(tecnicoId, {
    nombre: 'Split Inverter 18.000 BTU',
    marca: 'LG',
    modelo: 'S4-W18',
    btu: 18000,
    tipo: 'split muro',
    descripcion: 'Ideal para living o oficina. Bajo consumo.',
    precioLista: 620000,
    costo: 380000,
    destacado: false,
    visible: true,
    imagenUrl: '/imagenes/productos/placeholder.svg',
  } as ProductoCreate)

  const hoy = new Date()
  const en30 = new Date(hoy.getTime() + 30 * 24 * 60 * 60 * 1000)
  const hace15 = new Date(hoy.getTime() - 15 * 24 * 60 * 60 * 1000)

  await createOferta(tecnicoId, {
    productoId: id1,
    titulo: 'Promo instalación 12.000 BTU',
    descripcion: 'Incluye mano de obra e insumos básicos. Válido 30 días.',
    descuentoTipo: 'porcentaje',
    descuentoValor: 10,
    precioFinal: 405000,
    fechaInicio: startOfDay(hoy),
    fechaFin: startOfDay(en30),
    activa: true,
  })

  await createOferta(tecnicoId, {
    productoId: id2,
    titulo: 'Oferta expirada (no aparece en Home)',
    descripcion: 'Solo para probar que no se muestra.',
    descuentoTipo: 'monto',
    descuentoValor: 20000,
    precioFinal: 600000,
    fechaInicio: startOfDay(hace15),
    fechaFin: startOfDay(new Date(hace15.getTime() + 7 * 24 * 60 * 60 * 1000)),
    activa: true,
  })
}
