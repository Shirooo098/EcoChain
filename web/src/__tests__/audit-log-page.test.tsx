import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest"
import { AuditLogPage } from "@/pages/audit-log"
import { api } from "@/lib/api"

const entry = {
  id: "1",
  timestamp: "09/05/2026, 10:00 AM",
  actor: { name: "Ada Admin", role: "admin" as const },
  actionType: "update" as const,
  action: "Changed role",
  target: "Grace User",
  ipAddress: null,
}
const legacyEntry = { ...entry, id: "legacy", actionType: "access_denied", ipAddress: "192.0.2.1" }

describe("AuditLogPage", () => {
  beforeEach(() => vi.spyOn(api, "getAuditLog").mockResolvedValue({ success: true, entries: [entry], hasMore: true }))
  afterEach(() => vi.restoreAllMocks())

  it("sends search and filter values to the server and renders returned entries", async () => {
    const user = userEvent.setup()
    render(<AuditLogPage />)
    await screen.findByText("Ada Admin")

    await user.type(screen.getByLabelText("Search audit log"), "Grace")
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 50, offset: 0, search: "Grace" })))

    await user.selectOptions(screen.getByLabelText("Action type"), "delete")
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ actionType: "delete" })))
    await user.selectOptions(screen.getByLabelText("Actor role"), "admin")
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ actionType: "delete", role: "admin" })))
  })

  it("uses server pagination and renders Hidden for a null IP address", async () => {
    const user = userEvent.setup()
    render(<AuditLogPage />)
    await screen.findByText("Hidden")
    await user.click(screen.getByRole("button", { name: "Next" }))
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 50, offset: 50 })))
    await user.click(screen.getByRole("button", { name: "Previous" }))
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 50, offset: 0 })))
    expect(screen.getByText("Hidden")).toBeInTheDocument()
  })

  it("resets to the first page when search or filters change", async () => {
    const user = userEvent.setup()
    render(<AuditLogPage />)
    await screen.findByText("Ada Admin")

    await user.click(screen.getByRole("button", { name: "Next" }))
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 50 })))
    await user.type(screen.getByLabelText("Search audit log"), "x")
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 0, search: "x" })))

    await user.click(screen.getByRole("button", { name: "Next" }))
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 50 })))
    await user.selectOptions(screen.getByLabelText("Action type"), "delete")
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 0, actionType: "delete" })))

    await user.click(screen.getByRole("button", { name: "Next" }))
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 50 })))
    await user.selectOptions(screen.getByLabelText("Actor role"), "admin")
    await waitFor(() => expect(api.getAuditLog).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 0, role: "admin" })))
  })

  it("renders legacy action types without crashing", async () => {
    vi.mocked(api.getAuditLog).mockResolvedValue({ success: true, entries: [legacyEntry], hasMore: false })
    render(<AuditLogPage />)
    expect(await screen.findByText("access_denied")).toBeInTheDocument()
  })
})
