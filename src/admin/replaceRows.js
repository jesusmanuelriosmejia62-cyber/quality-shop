// Guarda las tallas o los colores de una prenda sin riesgo de dejarla vacía si algo falla:
// primero se guardan (o actualizan) las filas del formulario y solo después se borran las que sobran.
const quote = (v) => `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

export async function replaceRows(supabase, table, productId, rows, keyCol) {
  if (rows.length) {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: `product_id,${keyCol}` })
    if (error) throw error
  }
  let del = supabase.from(table).delete().eq('product_id', productId)
  if (rows.length) del = del.not(keyCol, 'in', `(${rows.map((r) => quote(r[keyCol])).join(',')})`)
  const { error } = await del
  if (error) throw error
}

// Devuelve el primer valor que aparece repetido (sin importar mayúsculas ni espacios), o null si no hay
export function firstRepeated(values) {
  const seen = new Set()
  for (const v of values) {
    const k = v.trim().toLowerCase()
    if (seen.has(k)) return v.trim()
    seen.add(k)
  }
  return null
}
