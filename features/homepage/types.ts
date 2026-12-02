export type HomepageSort =
  | "ending_soon"
  | "highest_discount"
  | "most_available"
  | "starting_soon"

export interface HomepageFeedback {
  type: "success" | "error"
  message: string
}

export interface FetchHomepageCampaignsOptions {
  cursor?: string | null
  append?: boolean
  signal?: AbortSignal
}
