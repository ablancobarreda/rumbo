import { useEffect, useState, type ReactNode } from 'react'
import { cup, leerCup, leerUsd, recorta, usd, vendidas } from '../cuentas'
import { ETAPAS, TIPOS, etapa as buscarEtapa, hoy, nuevoId } from '../modelo'
import type { Bolsillo, Compra, Estado, EtapaId, Gasto, Moneda, Tipo, Venta, Via, Viaje } from '../modelo'
import { nombreDelMes } from '../modelo'
import { BotonBorde, BotonPrincipal, Campo, Etiqueta, Nota, Pastilla, Segmentado, Separador } from './Comunes'

/** Qué formulario está abierto. */
export type Hoja =
  | { tipo: 'gasto'; etapa: EtapaId }
  | { tipo: 'compra'; viajeId: string; compra: Compra | null }
  | { tipo: 'venta'; viajeId: string; compra: Compra }
  | { tipo: 'bolsillo' }
  | { tipo: 'tasa' }
  | { tipo: 'viajes' }
  | { tipo: 'renombrar'; viaje: Viaje }
  | { tipo: 'datos' }

export function HojaBase({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && alCerrar()
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [alCerrar])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button type="button" aria-label="Cerrar" onClick={alCerrar} className="absolute inset-0 bg-negro/35" />
      <div
        role="dialog" aria-modal="true" aria-label={titulo}
        className="relative w-full max-w-lg bg-white rounded-t-3xl max-h-[92vh] overflow-y-auto animate-[subir_.22s_ease-out]"
      >
        <div className="sticky top-0 bg-white pt-3 pb-1 flex justify-center">
          <span className="h-1 w-9 rounded-full bg-linea" />
        </div>
        <div className="px-[22px] pb-7 pb-segura flex flex-col gap-4">
          <h2 className="t-headline">{titulo}</h2>
          {children}
        </div>
      </div>
      {/* Solo desliza: un desvanecido dejaría ver la pantalla a través de la hoja. */}
      <style>{'@keyframes subir{from{transform:translateY(18px)}to{transform:none}}'}</style>
    </div>
  )
}

export function HojaGasto({ etapaInicial, tasaHoy, alCerrar, alGuardar }: {
  etapaInicial: EtapaId; tasaHoy: number; alCerrar: () => void; alGuardar: (g: Gasto) => void
}) {
  const [etapa, setEtapa] = useState<EtapaId>(etapaInicial)
  const [concepto, setConcepto] = useState('')
  const [enUsd, setEnUsd] = useState('')
  const [enCup, setEnCup] = useState('')
  const [porPaquetes, setPorPaquetes] = useState(false)
  const [paquetes, setPaquetes] = useState('1')
  const [kilos, setKilos] = useState('20')
  const [precioPaquete, setPrecioPaquete] = useState('110')

  const totalEnvio = leerUsd(paquetes) * leerUsd(precioPaquete)
  const montoUsd = porPaquetes ? totalEnvio : leerUsd(enUsd)
  const montoCup = porPaquetes ? 0 : leerCup(enCup)

  return (
    <HojaBase titulo="Anotar un gasto" alCerrar={alCerrar}>
      <div className="flex flex-col gap-2">
        <Etiqueta>¿En qué momento del viaje?</Etiqueta>
        <div className="flex flex-wrap gap-1.5">
          {ETAPAS.map((e) => (
            <Pastilla key={e.id} activo={e.id === etapa} onClick={() => setEtapa(e.id)}>{e.titulo}</Pastilla>
          ))}
        </div>
      </div>

      <Campo etiqueta="¿Qué fue?" valor={concepto} alCambiar={setConcepto} marcador="Taxi, hospedaje, maleta…" />
      <div className="flex flex-wrap gap-1.5">
        {buscarEtapa(etapa).sugerencias.map((s) => (
          <Pastilla key={s} onClick={() => setConcepto(s)}>{s}</Pastilla>
        ))}
      </div>

      {etapa === 'ENVIO' && (
        <>
          <Separador />
          <button type="button" onClick={() => setPorPaquetes(!porPaquetes)} className="t-label text-rosa text-left py-1">
            {porPaquetes ? 'Quitar el cálculo por paquetes' : 'Calcular por paquetes de kilos'}
          </button>
          {porPaquetes && (
            <>
              <div className="flex gap-3">
                <Campo etiqueta="Paquetes" valor={paquetes} alCambiar={setPaquetes} numerico className="flex-1" />
                <Campo etiqueta="Kg c/u" valor={kilos} alCambiar={setKilos} numerico className="flex-1" />
                <Campo etiqueta="Precio c/u" valor={precioPaquete} alCambiar={setPrecioPaquete} prefijo="$" numerico className="flex-1" />
              </div>
              <Nota>Total del envío: {usd(totalEnvio)} · {Math.round(leerUsd(paquetes) * leerUsd(kilos))} kg</Nota>
            </>
          )}
        </>
      )}

      {!porPaquetes && (
        <>
          <div className="flex gap-3">
            <Campo etiqueta="En dólares" valor={enUsd} alCambiar={setEnUsd} prefijo="$" numerico marcador="0" className="flex-1" />
            <Campo etiqueta="En pesos" valor={enCup} alCambiar={setEnCup} sufijo="CUP" numerico marcador="0" className="flex-1" />
          </div>
          {montoCup > 0 && tasaHoy > 0 && <Nota>Al cambio de hoy, {cup(montoCup)} son {usd(montoCup / tasaHoy)}.</Nota>}
        </>
      )}

      <BotonPrincipal
        className="w-full"
        disabled={concepto.trim() === '' || (montoUsd <= 0 && montoCup <= 0)}
        onClick={() => {
          alGuardar({
            id: nuevoId(), etapa, concepto: concepto.trim(), usd: montoUsd, cup: montoCup, tasa: tasaHoy,
            envio: porPaquetes && leerUsd(paquetes) > 0
              ? { paquetes: Math.trunc(leerUsd(paquetes)), kg: leerUsd(kilos) || 20, precioUnidad: leerUsd(precioPaquete) }
              : null,
          })
          alCerrar()
        }}
      >Anotar el gasto</BotonPrincipal>
    </HojaBase>
  )
}

export function HojaCompra({ compra, alCerrar, alGuardar }: {
  compra: Compra | null; alCerrar: () => void; alGuardar: (c: Compra) => void
}) {
  const [nombre, setNombre] = useState(compra?.nombre ?? '')
  const [cantidad, setCantidad] = useState(compra ? String(compra.cantidad) : '')
  const [costo, setCosto] = useState(compra ? recorta(compra.costoUnidad) : '')
  const [precio, setPrecio] = useState(compra && compra.precioVenta > 0 ? recorta(compra.precioVenta) : '')
  const [moneda, setMoneda] = useState<Moneda>(compra?.moneda ?? 'CUP')
  const [via, setVia] = useState<Via>(compra?.via ?? 'MALETA')
  const [tipo, setTipo] = useState<Tipo>(compra?.tipo ?? 'ROPA')

  return (
    <HojaBase titulo={compra ? 'Editar la compra' : 'Anotar una compra'} alCerrar={alCerrar}>
      <Campo etiqueta="¿Qué compraste?" valor={nombre} alCambiar={setNombre} marcador="Pulóveres, tenis, perfumes…" />
      <div className="flex gap-3">
        <Campo etiqueta="Cantidad" valor={cantidad} alCambiar={setCantidad} numerico marcador="0" className="flex-1" />
        <Campo etiqueta="Costo c/u" valor={costo} alCambiar={setCosto} prefijo="$" numerico marcador="0" className="flex-1" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Etiqueta>¿En qué moneda lo vendes?</Etiqueta>
        <Segmentado valor={moneda} opciones={[['CUP', 'Pesos (CUP)'], ['USD', 'Dólares (USD)']]} alElegir={setMoneda} />
      </div>
      <Campo
        etiqueta={moneda === 'CUP' ? 'Precio de venta c/u en pesos' : 'Precio de venta c/u en dólares'}
        valor={precio} alCambiar={setPrecio}
        prefijo={moneda === 'USD' ? '$' : undefined} sufijo={moneda === 'CUP' ? 'CUP' : undefined}
        numerico marcador="0"
      />
      <div className="flex flex-col gap-1.5">
        <Etiqueta>¿Cómo lo llevas?</Etiqueta>
        <Segmentado valor={via} opciones={[['MALETA', 'En la maleta'], ['ENVIO', 'Por envío']]} alElegir={setVia} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Etiqueta>Tipo de mercancía</Etiqueta>
        <div className="flex flex-wrap gap-1.5">
          {TIPOS.map((x) => <Pastilla key={x.id} activo={x.id === tipo} onClick={() => setTipo(x.id)}>{x.etiqueta}</Pastilla>)}
        </div>
      </div>
      <BotonPrincipal
        className="w-full"
        disabled={nombre.trim() === '' || leerUsd(cantidad) <= 0}
        onClick={() => {
          alGuardar({
            id: compra?.id ?? nuevoId(),
            ventas: compra?.ventas ?? [],
            nombre: nombre.trim(),
            cantidad: Math.trunc(leerUsd(cantidad)),
            costoUnidad: leerUsd(costo),
            precioVenta: moneda === 'CUP' ? leerCup(precio) : leerUsd(precio),
            moneda, via, tipo,
          })
          alCerrar()
        }}
      >{compra ? 'Guardar cambios' : 'Anotar la compra'}</BotonPrincipal>
    </HojaBase>
  )
}

export function HojaVenta({ compra, tasaHoy, alCerrar, alGuardar }: {
  compra: Compra; tasaHoy: number; alCerrar: () => void; alGuardar: (v: Venta) => void
}) {
  const resto = compra.cantidad - vendidas(compra)
  const [cantidad, setCantidad] = useState('1')
  const [precio, setPrecio] = useState(compra.precioVenta > 0 ? recorta(compra.precioVenta) : '')
  const [moneda, setMoneda] = useState<Moneda>(compra.moneda)

  const piezas = Math.min(Math.trunc(leerUsd(cantidad)), resto)
  const valor = moneda === 'CUP' ? leerCup(precio) : leerUsd(precio)

  return (
    <HojaBase titulo="Anotar una venta" alCerrar={alCerrar}>
      <Nota>{compra.nombre} · te quedan {resto} por vender.</Nota>
      <div className="flex gap-3">
        <Campo etiqueta="¿Cuántas vendiste?" valor={cantidad} alCambiar={setCantidad} numerico marcador="0" className="flex-1" />
        <Campo etiqueta="Precio c/u" valor={precio} alCambiar={setPrecio} numerico marcador="0" className="flex-1" />
      </div>
      <Segmentado valor={moneda} opciones={[['CUP', 'Pesos (CUP)'], ['USD', 'Dólares (USD)']]} alElegir={setMoneda} />
      {piezas > 0 && valor > 0 && (
        <p className="t-title">
          Cobras {moneda === 'CUP' ? `${cup(piezas * valor)} · ${usd(tasaHoy > 0 ? (piezas * valor) / tasaHoy : 0)}` : usd(piezas * valor)}
        </p>
      )}
      <div className="flex gap-3">
        <BotonBorde className="flex-1" onClick={() => setCantidad(String(resto))}>Vendí todo</BotonBorde>
        <BotonPrincipal
          className="flex-1" disabled={piezas <= 0 || valor <= 0}
          onClick={() => {
            alGuardar({ id: nuevoId(), cantidad: piezas, precio: valor, moneda, tasa: tasaHoy, fecha: hoy() })
            alCerrar()
          }}
        >Anotar venta</BotonPrincipal>
      </div>
    </HojaBase>
  )
}

export function HojaBolsillo({ bolsillo, alCerrar, alGuardar }: {
  bolsillo: Bolsillo; alCerrar: () => void; alGuardar: (b: Bolsillo) => void
}) {
  const [enUsd, setEnUsd] = useState(bolsillo.usd > 0 ? recorta(bolsillo.usd) : '')
  const [enCup, setEnCup] = useState(bolsillo.cup > 0 ? recorta(bolsillo.cup) : '')
  return (
    <HojaBase titulo="Con cuánto sales de tu casa" alCerrar={alCerrar}>
      <Nota>Anótalo en dólares y en pesos. La app te va diciendo cuánto te queda.</Nota>
      <div className="flex gap-3">
        <Campo etiqueta="En dólares" valor={enUsd} alCambiar={setEnUsd} prefijo="$" numerico marcador="0" className="flex-1" />
        <Campo etiqueta="En pesos" valor={enCup} alCambiar={setEnCup} sufijo="CUP" numerico marcador="0" className="flex-1" />
      </div>
      <BotonPrincipal className="w-full" onClick={() => { alGuardar({ usd: leerUsd(enUsd), cup: leerCup(enCup) }); alCerrar() }}>
        Guardar
      </BotonPrincipal>
    </HojaBase>
  )
}

export function HojaTasa({ tasaHoy, alCerrar, alGuardar }: { tasaHoy: number; alCerrar: () => void; alGuardar: (v: number) => void }) {
  const [valor, setValor] = useState(String(Math.round(tasaHoy)))
  return (
    <HojaBase titulo="El dólar de hoy" alCerrar={alCerrar}>
      <Nota>Con este cambio la app pasa los pesos a dólares. Cada gasto y cada venta guarda el cambio del día en que lo anotaste.</Nota>
      <Campo etiqueta="1 USD son…" valor={valor} alCambiar={setValor} sufijo="CUP" numerico />
      <BotonPrincipal className="w-full" disabled={leerCup(valor) <= 0} onClick={() => { alGuardar(leerCup(valor)); alCerrar() }}>
        Guardar
      </BotonPrincipal>
    </HojaBase>
  )
}

export function HojaViajes({ estado, alCerrar, alElegir, alCrear, alRenombrar, alBorrar }: {
  estado: Estado; alCerrar: () => void; alElegir: (id: string) => void; alCrear: (n: string) => void
  alRenombrar: (v: Viaje) => void; alBorrar: (v: Viaje) => void
}) {
  const [nombre, setNombre] = useState(nombreDelMes())
  return (
    <HojaBase titulo="Mis viajes" alCerrar={alCerrar}>
      {estado.viajes.map((v) => (
        <div key={v.id}>
          <div className="flex items-center gap-1">
            <button type="button" className="flex-1 py-3 text-left" onClick={() => { alElegir(v.id); alCerrar() }}>
              <span className={`block t-titulo-m ${v.id === estado.activo ? 'text-rosa' : ''}`}>{v.nombre}</span>
              <span className="block t-body-s text-gris">
                {v.compras.length} compra{v.compras.length === 1 ? '' : 's'} · {v.gastos.length} gasto{v.gastos.length === 1 ? '' : 's'}
                {v.ejemplo ? ' · ejemplo' : ''}
              </span>
            </button>
            <button type="button" className="t-body-s text-rosa px-2 py-3" onClick={() => alRenombrar(v)}>Renombrar</button>
            {estado.viajes.length > 1 && (
              <button type="button" className="t-body-s text-rojo px-2 py-3" onClick={() => alBorrar(v)}>Borrar</button>
            )}
          </div>
          <Separador />
        </div>
      ))}
      <Campo etiqueta="Empezar un viaje nuevo" valor={nombre} alCambiar={setNombre} />
      <BotonPrincipal className="w-full" onClick={() => { alCrear(nombre); alCerrar() }}>Empezar este viaje</BotonPrincipal>
    </HojaBase>
  )
}

export function HojaRenombrar({ viaje, alCerrar, alGuardar }: { viaje: Viaje; alCerrar: () => void; alGuardar: (n: string) => void }) {
  const [nombre, setNombre] = useState(viaje.nombre)
  return (
    <HojaBase titulo="Nombre del viaje" alCerrar={alCerrar}>
      <Campo valor={nombre} alCambiar={setNombre} />
      <BotonPrincipal className="w-full" disabled={nombre.trim() === ''} onClick={() => { alGuardar(nombre.trim()); alCerrar() }}>
        Guardar
      </BotonPrincipal>
    </HojaBase>
  )
}
