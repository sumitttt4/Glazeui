import { Cake, Cone, Keys, Kitchen, Lemons, Lights, Month, Outside, Wall } from "@/site/day"
import { Tile } from "./home-tile"

/** More of the free components, under the first ones. */
export function More() {
  return (
    <>
      <Tile slug="animated-icons" name="Animated icons" className="max-md:col-span-2"><Keys /></Tile>
      <Tile slug="palette-picker" name="Palette picker" className="max-lg:order-none max-lg:col-span-2"><Wall /></Tile>
      <Tile slug="toggle-group" name="Toggle group" className="max-md:col-span-2"><Cone /></Tile>
      <Tile slug="slider" name="Slider" className="max-md:col-span-2"><Outside /></Tile>
      <Tile slug="calendar" name="Calendar" className="max-lg:col-span-2"><Month /></Tile>
      <Tile slug="status-pill" name="Status pill" className="max-md:col-span-2"><Kitchen /></Tile>
      <Tile slug="animated-number" name="Animated number" className="max-md:hidden"><Lemons /></Tile>
      <Tile slug="switch" name="Switch" className="max-lg:col-span-2"><Lights /></Tile>
      <Tile slug="undo-button" name="Undo button" className="max-md:hidden"><Cake /></Tile>
    </>
  )
}
