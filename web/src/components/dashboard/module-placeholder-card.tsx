import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "react-router-dom"
import type { LucideIcon } from "lucide-react"
import { ArrowRight } from "lucide-react"

export interface ModulePlaceholderCardProps {
  title: string
  description: string
  href: string
  icon: LucideIcon
}

export const ModulePlaceholderCard: React.FC<ModulePlaceholderCardProps> = ({
  title,
  description,
  href,
  icon: Icon,
}) => {
  return (
    <Link to={href}>
      <Card className="h-full transition-colors hover:border-primary/50 hover:bg-accent/50">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="rounded-md bg-muted p-2">
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="ui-label font-medium">{title}</p>
            <p className="ui-label truncate text-xs text-muted-foreground">{description}</p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  )
}