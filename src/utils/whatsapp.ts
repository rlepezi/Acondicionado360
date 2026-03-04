/**
 * Genera enlaces de WhatsApp con mensajes dinámicos.
 * Formato: https://wa.me/56NUMERO?text=MENSAJE
 */

export function encodeWhatsAppText(text: string): string {
  return encodeURIComponent(text)
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const clean = phone.replace(/\D/g, '')
  const num = clean.startsWith('56') ? clean : `56${clean}`
  return `https://wa.me/${num}?text=${encodeWhatsAppText(text)}`
}

/** Mensaje por defecto para consulta de producto (sitio público) */
export function mensajeConsultaProducto(nombre: string, btu: number): string {
  return `Hola, me interesa el equipo ${nombre} (${btu} BTU) que vi en su página. ¿Está disponible? ¿Me puedes cotizar instalación?`
}

/** Mensaje por defecto para consulta de oferta (sitio público) */
export function mensajeConsultaOferta(titulo: string, nombre: string, btu: number): string {
  return `Hola, vi la oferta: ${titulo} para ${nombre} (${btu} BTU). ¿Sigue vigente? Quiero cotizar.`
}

export const PLANTILLAS = {
  confirmarVisita: (nombre: string, fecha: string) =>
    `Hola ${nombre}, te confirmo la visita programada para el ${fecha}. ¿Nos vemos?`,
  recordatorioMantencion: (nombre: string, equipo: string) =>
    `Hola ${nombre}, es tiempo de agendar la mantención de tu equipo ${equipo}. ¿Qué día te acomoda?`,
  seguimientoPostInstalacion: (nombre: string) =>
    `Hola ${nombre}, espero que todo funcione bien con tu nueva instalación. Cualquier duda, aquí estoy.`,
  enviarPromocion: (nombre: string, titulo: string, descripcion: string) =>
    `Hola ${nombre}, ${titulo}. ${descripcion} ¿Te interesa?`,
  mensajeGenerico: (nombre: string, mensaje: string) =>
    `Hola ${nombre}, ${mensaje}`,
}
