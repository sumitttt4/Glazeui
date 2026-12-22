import { FileUpload, type UploadOptions } from "@/components/ui/file-upload"

/** Stands in for your server: about two seconds a file. */
function send(_file: File, { signal, onProgress }: UploadOptions) {
  return new Promise<void>((resolve, reject) => {
    let sent = 0
    const timer = window.setInterval(() => {
      sent += 0.04 + Math.random() * 0.1
      onProgress(sent)
      if (sent >= 1) {
        window.clearInterval(timer)
        resolve()
      }
    }, 160)
    signal.addEventListener("abort", () => {
      window.clearInterval(timer)
      reject(new Error("Stopped"))
    })
  })
}

export default function FileUploadDemo() {
  return <FileUpload className="max-w-md" onUpload={send} accept="image/*,.pdf" maxSize={10_000_000} hint="Pictures and PDFs, up to 10 MB each" />
}
