import { Timestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { collection, addDoc } from 'firebase/firestore'

/**
 * Carga datos de ejemplo para que el sistema no esté vacío.
 * Ejecutar una vez con el usuario logueado (tecnicoId = uid).
 */
export async function seedData(tecnicoId: string): Promise<void> {
  const now = Timestamp.fromDate(new Date())

  const clienteRef = await addDoc(collection(db, 'clientes'), {
    tecnicoId,
    nombre: 'Juan Pérez',
    telefono: '+56987654321',
    correo: 'juan.perez@email.com',
    direccion: 'Av. Principal 123, Santiago',
    notas: 'Cliente preferencial. Prefiere contacto por WhatsApp.',
    createdAt: now,
    updatedAt: now,
  })

  const fechaInstalacion = '2024-09-01'
  const proximaMantencion = '2025-03-01'

  await addDoc(collection(db, 'instalaciones'), {
    tecnicoId,
    clienteId: clienteRef.id,
    clienteNombre: 'Juan Pérez',
    marca: 'Daikin',
    modelo: 'FTKC25',
    btu: '9000',
    tipoEquipo: 'Split',
    fechaInstalacion,
    mesesGarantia: 12,
    proximaMantencion,
    proveedor: 'Distribuidor XYZ',
    costoEquipo: 350000,
    precioInstalacion: 150000,
    fotos: [],
    notas: '',
    createdAt: now,
    updatedAt: now,
  })

  // Productos y ofertas: usar seed Productos/Ofertas desde Dashboard o seedProductosOfertas()

  const itemsInventario = [
    { nombre: 'Gas R410a', categoria: 'Refrigerantes', stockActual: 5, stockMinimo: 3, proveedor: 'Refrigerantes Chile', costoUnitario: 25000, unidad: 'kg' },
    { nombre: 'Filtro repuesto 9000 BTU', categoria: 'Repuestos', stockActual: 2, stockMinimo: 5, proveedor: 'Repuestos Clima', costoUnitario: 8000, unidad: 'un' },
    { nombre: 'Tubo cobre 1/4', categoria: 'Insumos', stockActual: 10, stockMinimo: 15, proveedor: 'Ferretería Central', costoUnitario: 3500, unidad: 'm' },
  ]

  for (const item of itemsInventario) {
    await addDoc(collection(db, 'inventario'), {
      tecnicoId,
      ...item,
      createdAt: now,
      updatedAt: now,
    })
  }
}
