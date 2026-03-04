/**
 * Seed demo: pricebook (equipos, servicio, insumos), clientes ejemplo y 2 cotizaciones.
 * Ejecutar manualmente desde Dev Tools en modo desarrollo.
 */
import { Timestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { collection, addDoc } from 'firebase/firestore'

const BTU_VALUES = [9000, 12000, 18000, 21000, 24000]
const EQUIPOS_PRECIOS = [280000, 350000, 480000, 550000, 620000]
const EQUIPOS_COSTOS = [220000, 280000, 380000, 430000, 490000]

export async function seedDemo(tecnicoId: string): Promise<void> {
  const now = Timestamp.fromDate(new Date())

  // 1) Pricebook: 5 equipos por BTU
  for (let i = 0; i < BTU_VALUES.length; i++) {
    await addDoc(collection(db, 'pricebook_items'), {
      tecnicoId,
      type: 'equipo',
      nombre: `Equipo ${BTU_VALUES[i]} BTU`,
      btu: BTU_VALUES[i],
      precioVenta: EQUIPOS_PRECIOS[i],
      costo: EQUIPOS_COSTOS[i],
      activo: true,
      createdAt: now,
      updatedAt: now,
    })
  }

  // 2) Servicio instalación estándar
  await addDoc(collection(db, 'pricebook_items'), {
    tecnicoId,
    type: 'servicio',
    nombre: 'Instalación estándar',
    precioVenta: 120000,
    costo: 40000,
    activo: true,
    createdAt: now,
    updatedAt: now,
  })

  // 3) 5 insumos
  const insumos = [
    { nombre: 'Tubo cobre 1/4', unidad: 'metro', precioVenta: 4500, costo: 3000 },
    { nombre: 'Gas R410a', unidad: 'kg', precioVenta: 28000, costo: 22000 },
    { nombre: 'Aislante', unidad: 'metro', precioVenta: 2500, costo: 1500 },
    { nombre: 'Cinta aislante', unidad: 'unidad', precioVenta: 3500, costo: 2000 },
    { nombre: 'Filtro repuesto', unidad: 'unidad', precioVenta: 12000, costo: 8000 },
  ]
  for (const inItem of insumos) {
    await addDoc(collection(db, 'pricebook_items'), {
      tecnicoId,
      type: 'insumo',
      nombre: inItem.nombre,
      unidad: inItem.unidad,
      precioVenta: inItem.precioVenta,
      costo: inItem.costo,
      activo: true,
      createdAt: now,
      updatedAt: now,
    })
  }

  // 4) Clientes ejemplo (si no existen, podrían duplicarse; en demo está bien)
  const cliente1Ref = await addDoc(collection(db, 'clientes'), {
    tecnicoId,
    nombre: 'María González',
    telefono: '+56912345678',
    correo: 'maria@email.com',
    direccion: 'Calle Ejemplo 456',
    notas: '',
    createdAt: now,
    updatedAt: now,
  })

  const cliente2Ref = await addDoc(collection(db, 'clientes'), {
    tecnicoId,
    nombre: 'Carlos López',
    telefono: '+56987654321',
    correo: 'carlos@email.com',
    direccion: 'Av. Norte 789',
    notas: '',
    createdAt: now,
    updatedAt: now,
  })

  const year = new Date().getFullYear()
  const numeroEnviada = `COT-${year}-0001`
  const numeroFinalizada = `COT-${year}-0002`

  const itemsEnviada = [
    {
      tipo: 'equipo',
      nombre: 'Equipo 12000 BTU',
      cantidad: 1,
      precioUnitario: 350000,
      costoUnitario: 280000,
      subtotalLinea: 350000,
      costoLinea: 280000,
    },
    {
      tipo: 'servicio',
      nombre: 'Instalación estándar',
      cantidad: 1,
      precioUnitario: 120000,
      costoUnitario: 40000,
      subtotalLinea: 120000,
      costoLinea: 40000,
    },
  ]
  const subtotalEnviada = 470000
  const totalEnviada = 470000
  const costoEnviada = 320000
  const margenEnviada = 150000
  const margenPctEnviada = (150000 / 470000) * 100

  await addDoc(collection(db, 'cotizaciones'), {
    tecnicoId,
    numero: numeroEnviada,
    estado: 'enviada',
    cliente: {
      clienteId: cliente1Ref.id,
      nombre: 'María González',
      telefono: '+56912345678',
      correo: 'maria@email.com',
      direccion: 'Calle Ejemplo 456',
    },
    items: itemsEnviada,
    descuentoValor: 0,
    subtotal: subtotalEnviada,
    total: totalEnviada,
    costoTotal: costoEnviada,
    margenBruto: margenEnviada,
    margenPct: margenPctEnviada,
    createdAt: now,
    updatedAt: now,
    enviadaAt: now,
    notas: null,
  })

  const finalizadaAt = new Date()
  await addDoc(collection(db, 'cotizaciones'), {
    tecnicoId,
    numero: numeroFinalizada,
    estado: 'finalizada',
    cliente: {
      clienteId: cliente2Ref.id,
      nombre: 'Carlos López',
      telefono: '+56987654321',
      correo: 'carlos@email.com',
      direccion: 'Av. Norte 789',
    },
    items: [
      {
        tipo: 'equipo',
        nombre: 'Equipo 18000 BTU',
        cantidad: 1,
        precioUnitario: 480000,
        costoUnitario: 380000,
        subtotalLinea: 480000,
        costoLinea: 380000,
      },
      {
        tipo: 'servicio',
        nombre: 'Instalación estándar',
        cantidad: 1,
        precioUnitario: 120000,
        costoUnitario: 40000,
        subtotalLinea: 120000,
        costoLinea: 40000,
      },
    ],
    descuentoValor: 0,
    subtotal: 600000,
    total: 600000,
    costoTotal: 420000,
    margenBruto: 180000,
    margenPct: 30,
    createdAt: now,
    updatedAt: now,
    enviadaAt: now,
    finalizadaAt: Timestamp.fromDate(finalizadaAt),
    notas: null,
  })
}
