import { getConfigPublica } from './configPublica'
import { getProductoDestacado, getProductosVisibles } from './productos'
import { getOfertasActivasConProducto } from './ofertas'
import type { ConfigPublica } from '../types'
import type { Producto } from '../types'
import type { OfertaConProducto } from './ofertas'

export interface HomeData {
  config: ConfigPublica | null
  destacado: Producto | null
  productosVisibles: Producto[]
  ofertasActivas: OfertaConProducto[]
}

export async function getHomeData(tecnicoId: string): Promise<HomeData> {
  const [config, destacado, productosVisibles, ofertasActivas] =
    await Promise.all([
      getConfigPublica(tecnicoId),
      getProductoDestacado(tecnicoId),
      getProductosVisibles(tecnicoId),
      getOfertasActivasConProducto(tecnicoId),
    ])
  return {
    config,
    destacado,
    productosVisibles,
    ofertasActivas,
  }
}
