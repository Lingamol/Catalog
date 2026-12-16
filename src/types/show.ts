export interface ShowImage {
  medium: string
  original: string
}

export interface ShowRating {
  average: number | null
}

export interface Show {
  id: number
  name: string
  premiered: string | null
  genres: string[]
  rating: ShowRating | null
  image: ShowImage | null
  summary: string | null
  status: string | null
  language: string | null
  runtime: number | null
  averageRuntime: number | null
}

export interface SearchResult {
  score: number
  show: Show
}
