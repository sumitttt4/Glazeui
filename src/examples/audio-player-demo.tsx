import * as React from "react"

import { AudioPlayer } from "@/components/ui/audio-player"

const NOTES = [0, 4, 7, 11, 12, 7, 4, 2, 0, 5, 9, 12, 14, 9, 5, 4, 2, 7, 11, 14, 12, 7, 4, 0]

/** A short tune as a WAV file, made here so the example has nothing to download. */
function tune() {
  const rate = 16_000
  const each = 0.5
  const samples = new Int16Array(rate * (NOTES.length * each + 1.5))
  NOTES.forEach((note, n) => {
    const pitch = 261.63 * 2 ** (note / 12)
    const loud = 0.12 + 0.16 * Math.sin((n / NOTES.length) * Math.PI) + (n % 4 === 0 ? 0.07 : 0)
    for (let i = 0; i < rate * 1.8; i++) {
      const at = Math.floor(n * each * rate) + i
      if (at >= samples.length) break
      const t = i / rate
      const wave = Math.sin(2 * Math.PI * pitch * t) + 0.35 * Math.sin(4 * Math.PI * pitch * t) * Math.exp(-t * 5)
      samples[at] += wave * loud * Math.min(1, t * 90) * Math.exp(-t * 3.2) * 20_000
    }
  })
  const head = new DataView(new ArrayBuffer(44))
  const word = (at: number, text: string) => [...text].forEach((c, i) => head.setUint8(at + i, c.charCodeAt(0)))
  word(0, "RIFF")
  head.setUint32(4, 36 + samples.byteLength, true)
  word(8, "WAVEfmt ")
  head.setUint32(16, 16, true)
  head.setUint16(20, 1, true)
  head.setUint16(22, 1, true)
  head.setUint32(24, rate, true)
  head.setUint32(28, rate * 2, true)
  head.setUint16(32, 2, true)
  head.setUint16(34, 16, true)
  word(36, "data")
  head.setUint32(40, samples.byteLength, true)
  return new Blob([head, samples], { type: "audio/wav" })
}

export default function AudioPlayerDemo() {
  const [src, setSrc] = React.useState<string>()
  React.useEffect(() => {
    const url = URL.createObjectURL(tune())
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [])
  return <div className="min-h-28 w-full max-w-md">{src && <AudioPlayer src={src} title="Music box, take 3" note="Tue 14:20" />}</div>
}
