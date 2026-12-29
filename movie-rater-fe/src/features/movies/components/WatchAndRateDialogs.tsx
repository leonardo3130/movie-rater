import { useState } from 'react'
import { CreateWatchSessionDialog } from './CreateWatchSessionDialog'
import { RateMovieDialog } from './RateMovieDialog'

interface WatchAndRateDialogsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mediaId: string
  title: string
  posterUrl: string | null
}

/** "Mark as watched", followed by the rating of the session just created. */
export function WatchAndRateDialogs({
  open,
  onOpenChange,
  mediaId,
  title,
  posterUrl,
}: WatchAndRateDialogsProps) {
  const [rateOpen, setRateOpen] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)

  return (
    <>
      <CreateWatchSessionDialog
        open={open}
        onOpenChange={onOpenChange}
        mediaId={mediaId}
        title={title}
        posterUrl={posterUrl}
        onSuccess={(id) => {
          setSessionId(id)
          setRateOpen(true)
        }}
      />
      {sessionId && (
        <RateMovieDialog
          open={rateOpen}
          onOpenChange={setRateOpen}
          watchSessionId={sessionId}
          title={title}
          existingRating={null}
        />
      )}
    </>
  )
}
