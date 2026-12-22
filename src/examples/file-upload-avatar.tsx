import * as React from "react"

import { FileUpload } from "@/components/ui/file-upload"

export default function FileUploadAvatar() {
  const [name, setName] = React.useState<string>()
  return (
    <div className="w-full max-w-xs">
      <FileUpload multiple={false} maxFiles={1} accept="image/*" title="Drop a picture" hint="Square works best" onFilesChange={(files) => setName(files[0]?.name)} />
      <p className="mt-3 text-sm text-muted-foreground">{name ? `Your picture is ${name}` : "No picture yet"}</p>
    </div>
  )
}
