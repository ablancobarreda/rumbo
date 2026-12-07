// Las mismas pruebas que tiene la app Android (CuentasTest.kt). El motor es un port a mano
// de aritmética de dinero: si los dos lados pasan esto, dan los mismos números.

import { describe, expect, it } from 'vitest'
import { avisos, calcular, cobrado, leerCup, leerUsd, usd, vendidas } from './cuentas'
import { viajeEjemplo } from './ejemplo'
import { hoy, nuevoId, viajeVacio, type Compra } from './modelo'

const compra = (p: Partial<Compra> = {}): Compra => ({
  id: nuevoId(), nombre: 'X', cantidad: 10, costoUnidad: 2, precioVenta: 0,
  moneda: 'CUP', via: 'MALETA', tipo: 'ROPA', ventas: [], ...p,
})

describe('leer números como los escribe la gente en Cuba', () => {
  it('en dólares el punto es decimal', () => {
    expect(leerUsd('3.834')).toBeCloseTo(3.834)
    expect(leerUsd('$12.5')).toBeCloseTo(12.5)
  })

  it('en pesos el punto es de miles', () => {
    expect(leerCup('15.000')).toBe(15000)
    expect(leerCup('1.200.000')).toBe(1200000)
  })

  it('la coma decimal también vale', () => {
    expect(leerUsd('3,5')).toBeCloseTo(3.5)
    expect(leerCup('15.000,50')).toBeCloseTo(15000.5)
  })

  it('lo que no es un número es cero, y nada es negativo', () => {
    expect(leerUsd('')).toBe(0)
    expect(leerUsd('abc')).toBe(0)
    expect(leerUsd('-40')).toBe(0)
  })
})

describe('formato', () => {
  it('pone decimales solo cuando hacen falta', () => {
    expect(usd(2.5)).toBe('$2,50')
    expect(usd(4000)).toBe('$4.000')
    expect(usd(-30)).toBe('-$30')
  })
})

describe('las cuentas del viaje', () => {
  it('lo puesto es gastos más mercancía, y la ganancia lo que sobra de la venta', () => {
    const v = viajeEjemplo()
    const r = calcular(v, 785)
    expect(r.puesto).toBeCloseTo(r.gastos + r.mercancia)
    expect(r.ganancia).toBeCloseTo(r.ventaTotal - r.puesto)
    expect(r.gananciaReal).toBeCloseTo(r.cobrado - r.puesto)
    expect(r.piezas).toBe(300)
    expect(r.vendidas).toBe(90)
    expect(r.quedaPiezas).toBe(210)
    expect(r.paquetes).toBe(2)
    expect(r.kilos).toBe(40)
  })

  it('un viaje vacío no divide por cero', () => {
    const r = calcular(viajeVacio('Nuevo'), 0)
    expect(r.puesto).toBe(0)
    expect(r.factor).toBe(1)
    expect(Number.isFinite(r.ganancia)).toBe(true)
  })

  it('vender más piezas de las que hay no deja un resto negativo', () => {
    const c = compra({ cantidad: 5, ventas: [{ id: nuevoId(), cantidad: 9, precio: 1000, moneda: 'CUP', tasa: 800, fecha: hoy() }] })
    const v = { ...viajeVacio('V'), compras: [c] }
    const r = calcular(v, 800)
    expect(vendidas(c)).toBe(9)
    expect(r.vendidas).toBe(5)
    expect(r.quedaPiezas).toBe(0)
    expect(r.quedaCosto).toBe(0)
  })

  it('cada venta cobra con el cambio del día en que se anotó, no con el de hoy', () => {
    const c = compra({
      cantidad: 2, moneda: 'CUP',
      ventas: [
        { id: nuevoId(), cantidad: 1, precio: 8000, moneda: 'CUP', tasa: 400, fecha: hoy() },
        { id: nuevoId(), cantidad: 1, precio: 8000, moneda: 'CUP', tasa: 800, fecha: hoy() },
      ],
    })
    // 8000/400 = 20 y 8000/800 = 10: si usara la tasa de hoy para las dos, daría 20.
    expect(cobrado(c, 800)).toBeCloseTo(30)
  })

  it('el factor reparte los gastos entre la mercancía', () => {
    const v = { ...viajeVacio('V'), compras: [compra({ cantidad: 10, costoUnidad: 10 })] }
    const conGasto = { ...v, gastos: [{ id: nuevoId(), etapa: 'SALIDA' as const, concepto: 'Pasaje', usd: 100, cup: 0, tasa: 800, envio: null }] }
    const r = calcular(conGasto, 800)
    // 100 de mercancía + 100 de gastos: cada pieza cuesta el doble de lo que se pagó.
    expect(r.factor).toBeCloseTo(2)
  })
})

describe('avisos de aduana', () => {
  it('avisa si lleva muchas iguales en la maleta', () => {
    const t = avisos(compra({ cantidad: 20, precioVenta: 1000 })).map((a) => a.texto)
    expect(t.some((x) => x.includes('La Aduana'))).toBe(true)
  })

  it('no avisa por pocas', () => {
    expect(avisos(compra({ cantidad: 3, precioVenta: 1000 }))).toHaveLength(0)
  })

  it('el aseo en la maleta es buena noticia, no aviso', () => {
    const a = avisos(compra({ cantidad: 30, tipo: 'ASEO', precioVenta: 1000 }))
    expect(a).toHaveLength(1)
    expect(a[0].tono).toBe('BIEN')
  })

  it('avisa si falta el precio de venta', () => {
    expect(avisos(compra({ cantidad: 2, precioVenta: 0 }))[0].texto).toContain('Falta el precio')
  })
})
