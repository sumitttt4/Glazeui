"use client"

import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

const files = ["Photos", "Invoices", "Contracts"]

export function CheckboxIndeterminate() {
  const [chosen, setChosen] = React.useState(["Photos"])
  const all = chosen.length === files.length

  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox
          checked={all}
          indeterminate={!all && chosen.length > 0}
          onCheckedChange={() => setChosen(all ? [] : files)}
        />
        Everything
      </Label>
      {files.map((file) => (
        <Label key={file} className="ml-6 font-normal">
          <Checkbox
            checked={chosen.includes(file)}
            onCheckedChange={(checked) =>
              setChosen(checked ? [...chosen, file] : chosen.filter((f) => f !== file))
            }
          />
          {file}
        </Label>
      ))}
    </div>
  )
}
