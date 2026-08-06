import React, { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, ShieldCheck, Ban, ShieldOff, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EditRoleDialog } from "@/components/user-management/edit-role-dialog"
import { BanUserDialog } from "@/components/user-management/ban-user-dialog"
import { ConfirmActionDialog } from "@/components/user-management/confirm-action-dialog"
import type { Role } from "@/types/auth"
import type { UserEntry } from "@/types/user"

export interface UserActionsMenuProps {
  user: UserEntry
  onRoleChange: (userId: string, role: Role) => void
  onBan: (userId: string, banReason: string, banExpiresIn?: number) => void
  onUnban: (userId: string) => void
  onRemove: (userId: string) => void
}

export const UserActionsMenu: React.FC<UserActionsMenuProps> = ({
  user,
  onRoleChange,
  onBan,
  onUnban,
  onRemove,
}) => {
  const [roleDialogOpen, setRoleDialogOpen] = useState(false)
  const [banDialogOpen, setBanDialogOpen] = useState(false)
  const [unbanDialogOpen, setUnbanDialogOpen] = useState(false)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)

  const isBanned = user.status === "banned"

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              aria-label={`Actions for ${user.name}`}
            />
          }
        >
          <MoreVertical className="h-4 w-4 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setRoleDialogOpen(true)}>
            <ShieldCheck className="h-4 w-4" />
            Change Role
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => (isBanned ? setUnbanDialogOpen(true) : setBanDialogOpen(true))}
          >
            {isBanned ? <ShieldOff className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
            {isBanned ? "Unban User" : "Ban User"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setRemoveDialogOpen(true)}
            className="text-red-600 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
            Remove User
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditRoleDialog
        user={user}
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        onSave={onRoleChange}
      />

      <BanUserDialog
        user={user}
        open={banDialogOpen}
        onOpenChange={setBanDialogOpen}
        onConfirm={onBan}
      />

      <ConfirmActionDialog
        open={unbanDialogOpen}
        onOpenChange={setUnbanDialogOpen}
        title={`Unban ${user.name}?`}
        description="This will restore the user's access to the platform."
        confirmLabel="Unban User"
        onConfirm={() => onUnban(user.id)}
      />

      <ConfirmActionDialog
        open={removeDialogOpen}
        onOpenChange={setRemoveDialogOpen}
        title={`Remove ${user.name}?`}
        description="This permanently deletes the user's account and cannot be undone."
        confirmLabel="Remove User"
        destructive
        onConfirm={() => onRemove(user.id)}
      />
    </>
  )
}