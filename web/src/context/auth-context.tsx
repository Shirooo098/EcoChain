import React, { createContext, useContext } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/lib/auth-client"
import type { User, Session, AuthState } from "@/types/auth"

interface AuthContextType extends AuthState {
  refetchSession: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const res = await authClient.getSession()

      if (res?.error || !res?.data) {
        return null
      }

      return res.data as unknown as { user: User; session: Session }
    },
  })

  const refetchSession = async () => {
    await refetch()
  }

  const signOut = async () => {
    await authClient.signOut()
    queryClient.setQueryData(["session"], null)
    await refetch()
  }

  const user = data?.user ?? null
  const session = data?.session ?? null
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated,
        refetchSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider")
  }

  return context
}
