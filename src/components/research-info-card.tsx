import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Base types for our components
type BaseInfo = {
  name: string
  description: string
  keyPoints: string[]
}

type CharacterInfo = BaseInfo & {
  characterInfo: {
    keyTraits: string[]
    relationships: string[]
    characterDevelopment: string[]
    significantMoments: string[]
  }
}

type ShowInfo = BaseInfo & {
  showInfo: {
    keyCharacterArcs: string[]
    majorThemes: string[]
    pivotalEpisodes: string[]
  }
}

type EpisodeInfo = BaseInfo & {
  episodeInfo: {
    seasonContext: string
    plotThreads: string[]
    characterDevelopments: string[]
    thematicElements: string[]
    impactOnSeries: string
  }
}

type MovieInfo = BaseInfo & {
  movieInfo: {
    thematicElements: string[]
    characterArcs: string[]
    keySequences: string[]
    visualMotifs: string[]
    impactAndLegacy?: string
  }
}

export function ResearchInfoCard({ data }: { data: Record<string, any> }) {
  // Since the content is stored as JSON in the database, we need to parse it if it's a string
  const cardData = typeof data === "string" ? JSON.parse(data) : data

  switch (cardData.type) {
    case "character":
      return <CharacterCard data={cardData} />
    case "show":
      return <ShowCard data={cardData} />
    case "movie":
      return <MovieCard data={cardData} />
    default:
      return (
        <Card className="border-gray-200 bg-white shadow-lg">
          <InfoCardHeader title={cardData.name} type={cardData.type} />
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">{cardData.description}</p>
            <div>
              <p className="mb-1 text-xs text-gray-500">Key Points</p>
              <ul className="space-y-1 text-sm text-gray-600">
                {cardData.keyPoints?.map((point: string, i: number) => (
                  <li
                    key={i}
                    className="before:mr-2 before:text-gray-400 before:content-['•']"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )
  }
}

function InfoCardHeader({ title, type }: { title: string; type: string }) {
  return (
    <CardHeader className="pb-2">
      <CardTitle className="text-xl font-semibold text-gray-800">
        {title}
      </CardTitle>
      <p className="text-sm capitalize text-gray-500">{type}</p>
    </CardHeader>
  )
}

function CharacterCard({ data }: { data: CharacterInfo }) {
  return (
    <Card className="border-gray-200 bg-white shadow-lg">
      <InfoCardHeader title={data.name} type="Character" />
      <CardContent className="space-y-3">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="mb-2 text-xs text-gray-500">Key Traits</p>
          <div className="space-y-1 text-sm">
            {data.characterInfo.keyTraits.map((trait, i) => (
              <p key={i} className="font-medium text-gray-700">
                {trait}
              </p>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-xs text-gray-500">Relationships</p>
          <div className="flex flex-wrap gap-2">
            {data.characterInfo.relationships.map((rel, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                {rel}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-xs text-gray-500">Character Development</p>
          <ul className="space-y-1 text-sm text-gray-600">
            {data.characterInfo.characterDevelopment.map((dev, i) => (
              <li
                key={i}
                className="before:mr-2 before:text-gray-400 before:content-['•']"
              >
                {dev}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

function ShowCard({ data }: { data: ShowInfo }) {
  return (
    <Card className="border-gray-200 bg-white shadow-lg">
      <InfoCardHeader title={data.name} type="Show" />
      <CardContent className="space-y-3">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="mb-2 text-xs text-gray-500">Major Themes</p>
          <div className="flex flex-wrap gap-2">
            {data.showInfo.majorThemes.map((theme, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                {theme}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-xs text-gray-500">Key Character Arcs</p>
          <ul className="space-y-1 text-sm text-gray-600">
            {data.showInfo.keyCharacterArcs.map((arc, i) => (
              <li
                key={i}
                className="before:mr-2 before:text-gray-400 before:content-['•']"
              >
                {arc}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-1 text-xs text-gray-500">Pivotal Episodes</p>
          <ul className="space-y-1 text-sm text-gray-600">
            {data.showInfo.pivotalEpisodes.map((episode, i) => (
              <li
                key={i}
                className="before:mr-2 before:text-gray-400 before:content-['•']"
              >
                {episode}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

function MovieCard({ data }: { data: MovieInfo }) {
  return (
    <Card className="border-gray-200 bg-white shadow-lg">
      <InfoCardHeader title={data.name} type="Movie" />
      <CardContent className="space-y-3">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="mb-2 text-xs text-gray-500">Thematic Elements</p>
          <div className="flex flex-wrap gap-2">
            {data.movieInfo.thematicElements.map((theme, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                {theme}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-xs text-gray-500">Key Sequences</p>
          <ul className="space-y-1 text-sm text-gray-600">
            {data.movieInfo.keySequences.map((sequence, i) => (
              <li
                key={i}
                className="before:mr-2 before:text-gray-400 before:content-['•']"
              >
                {sequence}
              </li>
            ))}
          </ul>
        </div>

        {data.movieInfo.impactAndLegacy && (
          <div>
            <p className="mb-1 text-xs text-gray-500">Impact & Legacy</p>
            <p className="text-sm text-gray-700">
              {data.movieInfo.impactAndLegacy}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
