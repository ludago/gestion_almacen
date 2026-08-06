import { useState, useRef, useEffect } from "react"
import { Camera, ScanLine, Minus, Plus } from "lucide-react"

export default function RestockTab({ products, onRestock, onUnknown }) {
  const [mode, setMode] = useState("camera")
  const [code, setCode] = useState("")
  const [qty, setQty] = useState(1)
  const [cameraError, setCameraError] = useState(null)
  const [lastMatch, setLastMatch] = useState(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const detectorRef = useRef(null)
  const rafRef = useRef(null)
  const manualRef = useRef(null)

  const cameraSupported =
    typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia

  useEffect(() => {
    if (mode !== "camera") return
    if (!cameraSupported) {
      setCameraError("no-support")
      return
    }
    let cancelled = false

    ;(async () => {
      try {
        detectorRef.current = new window.BarcodeDetector({
          formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"],
        })
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        scanLoop()
      } catch (err) {
        setCameraError(err?.name === "NotAllowedError" ? "no-permission" : "no-camera")
      }
    })()

    return () => {
      cancelled = true
      cancelAnimationFrame(rafRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [mode])

  const scanLoop = () => {
    const tick = async () => {
      if (!videoRef.current || !detectorRef.current) return
      try {
        const codes = await detectorRef.current.detect(videoRef.current)
        if (codes.length) {
          handleDetected(codes[0].rawValue)
          return
        }
      } catch {}
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const handleDetected = (value) => {
    const match = products.find((p) => p.sku === value)
    setLastMatch({ code: value, product: match || null })
    if (!match) onUnknown(value)
  }

  const confirmRestock = () => {
    if (!lastMatch) return
    const ok = onRestock(lastMatch.code, qty)
    if (ok) {
      setLastMatch(null)
      setQty(1)
      scanLoop()
    }
  }

  const handleManualSubmit = (e) => {
    e.preventDefault()
    if (!code.trim()) return
    handleDetected(code.trim())
  }

  return (
    <div className="p-5 max-w-md mx-auto">
      <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ background: "var(--header-bg)" }}>
        <button
          onClick={() => { setMode("camera"); setLastMatch(null) }}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium"
          style={{
            background: mode === "camera" ? "var(--card)" : "transparent",
            boxShadow: mode === "camera" ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
          }}
        >
          <Camera size={15} /> Cámara
        </button>
        <button
          onClick={() => { setMode("manual"); setLastMatch(null); setTimeout(() => manualRef.current?.focus(), 50) }}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium"
          style={{
            background: mode === "manual" ? "var(--card)" : "transparent",
            boxShadow: mode === "manual" ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
          }}
        >
          <ScanLine size={15} /> A mano
        </button>
      </div>

      {mode === "camera" && (
        <div>
          {!cameraError && (
            <div className="relative rounded-lg overflow-hidden mb-3" style={{ background: "var(--ink)", aspectRatio: "3/4" }}>
              <video ref={videoRef} muted playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-8 rounded-lg pointer-events-none" style={{ border: "2px solid var(--success)" }} />
            </div>
          )}
          {cameraError === "no-support" && (
            <div className="text-sm p-4 rounded-md mb-3" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              Este navegador todavía no soporta lectura de códigos por cámara (típico en iPhone/Safari). Usá "A mano" â€” funciona igual de bien.
            </div>
          )}
          {cameraError === "no-permission" && (
            <div className="text-sm p-4 rounded-md mb-3" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              No se dio permiso de cámara. Revisá los permisos del sitio en el navegador, o usá "A mano".
            </div>
          )}
          {cameraError === "no-camera" && (
            <div className="text-sm p-4 rounded-md mb-3" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              No se pudo acceder a la cámara. Probá "A mano" mientras tanto.
            </div>
          )}
        </div>
      )}

      {mode === "manual" && (
        <form onSubmit={handleManualSubmit} className="mb-3">
          <input
            ref={manualRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Tipeá el código del producto"
            className="w-full px-3 py-3 rounded-md text-base outline-none mono mb-2"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            autoFocus
          />
          <button type="submit" className="w-full py-2.5 rounded-md font-medium text-sm" style={{ background: "var(--ink)", color: "var(--paper)" }}>
            Buscar código
          </button>
        </form>
      )}

      {lastMatch && (
        <div style={{ background: "var(--card)", border: `1px solid ${lastMatch.product ? "var(--border-light)" : "var(--amber-text)"}` }} className="rounded-lg p-4 mt-2">
          {lastMatch.product ? (
            <>
              <div className="text-xs opacity-50 mono mb-1">{lastMatch.code}</div>
              <div className="font-semibold mb-1">{lastMatch.product.name}</div>
              <div className="text-xs opacity-60 mb-3">stock actual: {lastMatch.product.stock}</div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-sm font-medium">Cantidad a sumar</span>
                <div className="flex items-center gap-2 ml-auto">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-8 h-8 rounded flex items-center justify-center" style={{ background: "var(--header-bg)" }}>
                    <Minus size={14} />
                  </button>
                  <span className="mono w-8 text-center font-semibold">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="w-8 h-8 rounded flex items-center justify-center" style={{ background: "var(--header-bg)" }}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <button onClick={confirmRestock} className="w-full py-2.5 rounded-md font-semibold text-sm" style={{ background: "var(--success)", color: "var(--card)" }}>
                Sumar {qty} al stock
              </button>
            </>
          ) : (
            <>
              <div className="text-xs opacity-50 mono mb-1">{lastMatch.code}</div>
              <div className="text-sm" style={{ color: "var(--amber-text)" }}>
                Este código no está cargado en el inventario. Andá a "Inventario â†’ Nuevo producto" para darlo de alta primero.
              </div>
            </>
          )}
        </div>
      )}

      {!lastMatch && (
        <p className="text-xs opacity-50 text-center mt-4">
          Apuntá la cámara al código de barras del producto, o tipealo a mano. Sirve para cargar stock nuevo estando fuera del local.
        </p>
      )}
    </div>
  )
}
