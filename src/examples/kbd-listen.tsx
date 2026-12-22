import { Kbd, KbdGroup } from "@/components/ui/kbd"

export function KbdListen() {
  return (
    <KbdGroup>
      <Kbd listen="Shift">Shift</Kbd>
      <Kbd listen="k">K</Kbd>
    </KbdGroup>
  )
}
