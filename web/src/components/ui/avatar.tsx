import * as React from "react"
import { cn } from "@/lib/utils"

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  fallback?: string
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  fallback,
  className,
  ...props
}) => {
  const [imgError, setImgError] = React.useState(false)

  return (
    <div
      className={cn(
        "relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-muted flex items-center justify-center",
        className
      )}
      {...props}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="text-xs font-medium text-muted-foreground">
          {fallback}
        </span>
      )}
    </div>
  )
}