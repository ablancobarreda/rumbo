import { useRef, useState } from 'react'
import { comoTexto, desdeTexto } from '../almacen'
import type { Estado } from '../modelo'
import { hoy } from '../modelo'
import { BotonBorde, BotonNegro, BotonPrincipal, Nota, Separador } from './Comunes'
import { HojaBase } from './Hojas'

/**
 * El respaldo es la red de seguridad de toda la app: los datos viven solo en este navegador,
 * así que si se borra el historial o se desinstala, sin archivo no hay vuelta atrás.
 */
export function HojaDatos({ estado, alCerrar, alImportar }: {
  estado: Estado; alCerrar: () => void; alImportar: (e: Estado) => void
}) {
  const archivo = useRef<HTMLInputElement>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [porConfirmar, setPorConfirmar] = useState<Estado | null>(null)

  function descargar() {
    const blob = new Blob([comoTexto(estado)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rumbo-${hoy()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setAviso('Respaldo guardado. Mándatelo por correo o WhatsApp para tenerlo fuera del teléfono.')
  }

  async function leerArchivo(f: File) {
    const e = desdeTexto(await f.text())
    if (!e) {
      setAviso('Ese archivo no es un respaldo de Rumbo.')
      return
    }
    setAviso(null)
    setPorConfirmar(e)
  }

  const viajes = porConfirmar?.viajes.length ?? 0

  return (
    <HojaBase titulo="Tus datos" alCerrar={alCerrar}>
      <Nota>
        Todo lo que anotas se guarda solo en este teléfono, en este navegador. No viaja a ningún
        servidor y nadie más puede verlo. Eso también quiere decir que si borras los datos del
        navegador o quitas la app de la pantalla de inicio, se va contigo.
      </Nota>

      {porConfirmar ? (
        <>
          <Separador />
          <p className="t-titulo-m">
            Ese respaldo trae {viajes} viaje{viajes === 1 ? '' : 's'}. Al traerlo se reemplaza todo
            lo que tienes anotado ahora.
          </p>
          <div className="flex gap-3">
            <BotonBorde className="flex-1" onClick={() => setPorConfirmar(null)}>No</BotonBorde>
            <BotonPrincipal className="flex-1" onClick={() => { alImportar(porConfirmar); alCerrar() }}>
              Sí, reemplazar
            </BotonPrincipal>
          </div>
        </>
      ) : (
        <>
          <BotonNegro className="w-full" onClick={descargar}>Guardar un respaldo</BotonNegro>
          <BotonBorde className="w-full" onClick={() => archivo.current?.click()}>Traer un respaldo</BotonBorde>
          <input
            ref={archivo} type="file" accept="application/json,.json" className="hidden"
            onChange={(ev) => {
              const f = ev.target.files?.[0]
              ev.target.value = ''
              if (f) void leerArchivo(f)
            }}
          />
          <Nota>
            El mismo archivo sirve para la app de Android y para la web: puedes pasar tus viajes de
            un lado al otro, o a un teléfono nuevo.
          </Nota>
        </>
      )}

      {aviso && <p className="t-body-s text-rosa">{aviso}</p>}
    </HojaBase>
  )
}
