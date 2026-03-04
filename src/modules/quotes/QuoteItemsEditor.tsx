import { useState, useEffect } from 'react'
import type { CotizacionItem } from '../../types/quotes'
import type { PricebookItem } from '../../types/pricebook'
import { BTU_OPTIONS } from '../../types/pricebook'
import { getPricebookByType, getEquiposByBtu } from '../../services/pricebook'
import {
  computeLineSubtotal,
  computeLineCosto,
  computeTotals,
} from '../../utils/quotesCalc'
import { formatCLP } from '../../utils/formatCLP'
import { Plus, Trash2 } from 'lucide-react'

interface QuoteItemsEditorProps {
  tecnicoId: string
  items: CotizacionItem[]
  descuentoTipo: 'monto' | 'porcentaje' | undefined
  descuentoValor: number
  onChange: (
    items: CotizacionItem[],
    totals: {
      subtotal: number
      total: number
      costoTotal: number
      margenBruto: number
      margenPct: number
    }
  ) => void
  readOnly?: boolean
}

export function QuoteItemsEditor({
  tecnicoId,
  items,
  descuentoTipo,
  descuentoValor,
  onChange,
  readOnly = false,
}: QuoteItemsEditorProps) {
  const [equipos, setEquipos] = useState<PricebookItem[]>([])
  const [servicios, setServicios] = useState<PricebookItem[]>([])
  const [insumos, setInsumos] = useState<PricebookItem[]>([])
  const [localItems, setLocalItems] = useState<CotizacionItem[]>(items)
  const [selectedBtu, setSelectedBtu] = useState<number | ''>('')
  const [selectedServicioId, setSelectedServicioId] = useState('')
  const [selectedInsumoId, setSelectedInsumoId] = useState('')
  const [insumoCantidad, setInsumoCantidad] = useState(1)

  useEffect(() => {
    if (!tecnicoId) return
    getPricebookByType(tecnicoId, 'equipo').then(setEquipos)
    getPricebookByType(tecnicoId, 'servicio').then(setServicios)
    getPricebookByType(tecnicoId, 'insumo').then(setInsumos)
  }, [tecnicoId])

  useEffect(() => {
    setLocalItems(items)
  }, [items])

  const notify = (newItems: CotizacionItem[]) => {
    const { subtotal, total, costoTotal, margenBruto, margenPct } = computeTotals(
      newItems,
      descuentoTipo,
      descuentoValor
    )
    onChange(newItems, { subtotal, total, costoTotal, margenBruto, margenPct })
  }

  const addEquipo = async () => {
    if (selectedBtu === '' || !tecnicoId) return
    const eq = await getEquiposByBtu(tecnicoId, selectedBtu)
    if (!eq) return
    const cantidad = 1
    const precio = eq.precioVenta
    const costo = eq.costo
    const newItem: CotizacionItem = {
      tipo: 'equipo',
      refId: eq.id,
      nombre: eq.nombre,
      cantidad,
      precioUnitario: precio,
      costoUnitario: costo,
      subtotalLinea: computeLineSubtotal(cantidad, precio),
      costoLinea: computeLineCosto(cantidad, costo),
    }
    const next = [...localItems, newItem]
    setLocalItems(next)
    notify(next)
    setSelectedBtu('')
  }

  const addServicio = () => {
    const sv = servicios.find((s) => s.id === selectedServicioId)
    if (!sv) return
    const cantidad = 1
    const newItem: CotizacionItem = {
      tipo: 'servicio',
      refId: sv.id,
      nombre: sv.nombre,
      cantidad,
      precioUnitario: sv.precioVenta,
      costoUnitario: sv.costo,
      subtotalLinea: computeLineSubtotal(cantidad, sv.precioVenta),
      costoLinea: computeLineCosto(cantidad, sv.costo),
    }
    const next = [...localItems, newItem]
    setLocalItems(next)
    notify(next)
    setSelectedServicioId('')
  }

  const addInsumo = () => {
    const inItem = insumos.find((i) => i.id === selectedInsumoId)
    if (!inItem) return
    const cantidad = insumoCantidad || 1
    const newItem: CotizacionItem = {
      tipo: 'insumo',
      refId: inItem.id,
      nombre: inItem.nombre,
      cantidad,
      unidad: inItem.unidad,
      precioUnitario: inItem.precioVenta,
      costoUnitario: inItem.costo,
      subtotalLinea: computeLineSubtotal(cantidad, inItem.precioVenta),
      costoLinea: computeLineCosto(cantidad, inItem.costo),
    }
    const next = [...localItems, newItem]
    setLocalItems(next)
    notify(next)
    setSelectedInsumoId('')
    setInsumoCantidad(1)
  }

  const removeItem = (index: number) => {
    const next = localItems.filter((_, i) => i !== index)
    setLocalItems(next)
    notify(next)
  }

  const updateItemPrice = (index: number, precioUnitario: number) => {
    const it = localItems[index]
    if (!it) return
    const newIt: CotizacionItem = {
      ...it,
      precioUnitario,
      precioAjustado: true,
      subtotalLinea: computeLineSubtotal(it.cantidad, precioUnitario),
    }
    const next = localItems.map((i, idx) => (idx === index ? newIt : i))
    setLocalItems(next)
    notify(next)
  }

  const updateItemCantidad = (index: number, cantidad: number) => {
    const it = localItems[index]
    if (!it) return
    const newIt: CotizacionItem = {
      ...it,
      cantidad,
      subtotalLinea: computeLineSubtotal(cantidad, it.precioUnitario),
      costoLinea: it.costoUnitario != null ? computeLineCosto(cantidad, it.costoUnitario) : undefined,
    }
    const next = localItems.map((i, idx) => (idx === index ? newIt : i))
    setLocalItems(next)
    notify(next)
  }

  return (
    <div className="space-y-4">
      {!readOnly && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="mb-3 text-sm font-medium text-gray-700">Agregar ítems</p>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <select
                value={selectedBtu}
                onChange={(e) => setSelectedBtu(e.target.value === '' ? '' : Number(e.target.value))}
                className="input"
              >
                <option value="">Equipo BTU</option>
                {BTU_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b} BTU</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addEquipo}
                disabled={selectedBtu === ''}
                className="btn btn-primary"
              >
                <Plus className="inline h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedServicioId}
                onChange={(e) => setSelectedServicioId(e.target.value)}
                className="input"
              >
                <option value="">Servicio</option>
                {servicios.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addServicio}
                disabled={!selectedServicioId}
                className="btn btn-primary"
              >
                <Plus className="inline h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedInsumoId}
                onChange={(e) => setSelectedInsumoId(e.target.value)}
                className="input"
              >
                <option value="">Insumo</option>
                {insumos.map((i) => (
                  <option key={i.id} value={i.id}>{i.nombre} ({i.unidad ?? 'un'})</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={insumoCantidad}
                onChange={(e) => setInsumoCantidad(Number(e.target.value) || 1)}
                className="input"
              />
              <button
                type="button"
                onClick={addInsumo}
                disabled={!selectedInsumoId}
                className="btn btn-primary"
              >
                <Plus className="inline h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Ítem</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Cant.</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">P. unit.</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Subtotal</th>
              {!readOnly && <th className="px-4 py-2 w-10" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {localItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-sm text-gray-500">
                  Sin ítems. Agrega equipo, servicio o insumos arriba.
                </td>
              </tr>
            ) : (
              localItems.map((it, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2 text-sm">
                    <span className="font-medium text-gray-900">{it.nombre}</span>
                    {it.precioAjustado && (
                      <span className="ml-1 text-xs text-amber-600">(precio ajustado)</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {readOnly ? (
                      it.cantidad
                    ) : (
                      <input
                        type="number"
                        min={1}
                        value={it.cantidad}
                        onChange={(e) => updateItemCantidad(idx, Number(e.target.value) || 1)}
                        className="input"
                      />
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {readOnly ? (
                      formatCLP(it.precioUnitario)
                    ) : (
                      <input
                        type="number"
                        min={0}
                        value={it.precioUnitario}
                        onChange={(e) => updateItemPrice(idx, Number(e.target.value) || 0)}
                        className="input"
                      />
                    )}
                  </td>
                  <td className="px-4 py-2 text-right text-sm font-medium">{formatCLP(it.subtotalLinea)}</td>
                  {!readOnly && (
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        style={{ color: 'var(--color-text-muted)', cursor: 'pointer' }}
                        aria-label="Quitar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
