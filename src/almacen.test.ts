// El respaldo es la única forma de no perder los datos: si esto se rompe, se rompe en silencio
// y nadie se entera hasta que hace falta.

import { describe, expect, it } from 'vitest'
import { comoTexto, desdeTexto } from './almacen'
import { estadoInicial } from './ejemplo'

describe('respaldo', () => {
  it('ida y vuelta sin perder nada', () => {
    const e = estadoInicial()
    const vuelta = desdeTexto(comoTexto(e))
    expect(vuelta).toEqual(e)
  })

  it('acepta un Estado pelado, como el que exporta la app Android', () => {
    const e = estadoInicial()
    const vuelta = desdeTexto(JSON.stringify(e))
    expect(vuelta?.viajes).toHaveLength(1)
    expect(vuelta?.tasa).toBe(e.tasa)
  })

  it('rellena lo que falte en vez de romper la pantalla', () => {
    const vuelta = desdeTexto(JSON.stringify({ viajes: [{ id: 'x', nombre: 'Viejo' }] }))
    expect(vuelta?.activo).toBe('x')
    expect(vuelta?.tasa).toBe(800)
    expect(vuelta?.viajes[0].gastos).toEqual([])
    expect(vuelta?.viajes[0].compras).toEqual([])
    expect(vuelta?.viajes[0].bolsillo).toEqual({ usd: 0, cup: 0 })
  })

  it('un archivo que no es de Rumbo no reemplaza nada', () => {
    expect(desdeTexto('no soy json')).toBeNull()
    expect(desdeTexto('{"hola":1}')).toBeNull()
    expect(desdeTexto('{"viajes":[]}')).toBeNull()
  })
})
