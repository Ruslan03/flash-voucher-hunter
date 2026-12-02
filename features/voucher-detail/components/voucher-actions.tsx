import { Heart, Share2 } from "lucide-react"
import { Button } from "@/components/atoms/button"

export function VoucherActions({
  favorite,
  onFavorite,
  onShare,
}: {
  favorite: boolean
  onFavorite: () => void
  onShare: () => void
}) {
  return (
    <div className="flex gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={favorite}
        onClick={onFavorite}
        className="rounded-full bg-card/95 text-primary md:bg-transparent md:text-muted-foreground"
      >
        <Heart
          className={favorite ? "fill-destructive text-destructive" : ""}
        />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Share promotion"
        onClick={onShare}
        className="rounded-full bg-card/95 text-primary md:bg-transparent md:text-muted-foreground"
      >
        <Share2 />
      </Button>
    </div>
  )
}
