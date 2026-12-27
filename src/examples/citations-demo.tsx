import { Citations, CitedText, SourceList, type Source } from "@/components/ui/citations"

const sources: Source[] = [
  { title: "How honeybees keep the hive warm", url: "https://hive-notes.example/warmth", site: "Hive Notes", quote: "In cold weather the bees gather into a cluster around the queen." },
  { title: "Overwintering a colony", url: "https://apiary.example/winter-stores", site: "The Apiary", quote: "A colony may eat more than sixty pounds of honey before spring." },
  { title: "The winter cluster", url: "https://meadow.example/cluster", site: "Meadow Journal", quote: "Bees on the outside of the cluster change places with those inside." },
]

export default function CitationsDemo() {
  return (
    <Citations sources={sources} className="w-full max-w-md">
      <p className="text-[15px] leading-7">
        <CitedText>
          Honeybees don’t sleep through winter. They gather in a ball around the queen and shiver to stay warm [1], and the ones on the outside take turns in the middle [1, 3]. A colony lives on its own honey until spring [2].
        </CitedText>
      </p>
      <SourceList />
    </Citations>
  )
}
