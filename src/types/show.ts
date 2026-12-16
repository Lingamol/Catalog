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
}

export interface SearchResult {
  score: number
  show: Show
}
