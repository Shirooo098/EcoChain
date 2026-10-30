import React, { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import type { Role } from "@/types/auth"
import type { UserEntry } from "@/types/user"
import { z } from "zod"

export interface EditRoleDialogProps {
  user: UserEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (userId: string, role: Role) => void
}

const roleOptions: { value: Role; label: string; consequence: string }[] = [
  { value: "user", label: "User", consequence: "Mobile app only. No access to this portal." },
  {
    value: "moderator",
    label: "Moderator",
    consequence: "Can use this portal to verify redemptions, answer support tickets, and post announcements.",
  },
  {
    value: "admin",
    label: "Admin",
    consequence: "Full portal access, including changing roles, banning or removing users, and system settings.",
  },
]

const roleRank: Record<Role, number> = { user: 0, moderator: 1, admin: 2 }

const roleSchema = z.enum(["user", "moderator", "admin"])

export const EditRoleDialog: React.FC<EditRoleDialogProps> = ({
  user,
  open,
  onOpenChange,
  onSave,
}) => {
  const [selectedRole, setSelectedRole] = useState<Role>("user")

  useEffect(() => {
    if (user) setSelectedRole(user.role)
  }, [user])

  if (!user) return null

  const selected = roleOptions.find((option) => option.value === selectedRole)
  const promotingToAdmin = selectedRole === "admin" && user.role !== "admin"
  const demoting = roleRank[selectedRole] < roleRank[user.role]
  const risky = promotingToAdmin || demoting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change role for {user.name}</DialogTitle>
        </DialogHeader>

        <label htmlFor="edit-role" className="text-xs font-medium text-muted-foreground ui-label">
          Role
        </label>
        <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as Role)}>
          <SelectTrigger id="edit-role" aria-describedby="edit-role-consequence">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p
          id="edit-role-consequence"
          className={risky ? "text-sm font-medium text-destructive" : "text-sm text-muted-foreground"}
        >
          {selected?.consequence}
        </p>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={risky ? "destructive" : "default"}
            onClick={() => {
              onSave(user.id, roleSchema.parse(selectedRole))
              onOpenChange(false)
            }}
          >
            {promotingToAdmin ? "Make admin" : demoting ? `Demote to ${selected?.label}` : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
