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

const roleOptions: { value: Role; label: string }[] = [
  { value: "user", label: "User" },
  { value: "moderator", label: "Moderator" },
  { value: "admin", label: "Admin" },
]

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change role for {user.name}</DialogTitle>
        </DialogHeader>

        <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as Role)}>
          <SelectTrigger>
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

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave(user.id, roleSchema.parse(selectedRole))
              onOpenChange(false)
            }}
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
