import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const mocks = vi.hoisted(() => ({ from: vi.fn(), remove: vi.fn(), eq: vi.fn(), single: vi.fn(), storageFrom: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from, storage: { from: mocks.storageFrom } } }));
import { DeleteResourceButton } from "./DeleteResourceButton";
const resource = { id: "53d1aa85-a926-44d1-b020-407eaf8c6e75", title: "Shared verb activity", description: "", url: "https://example.org/activity", kind: "other", levels: ["b1"], skills: ["reading"], tags: [], created_at: "2026-11-23", qr_image_url: "test/qr.png", keep_original_link: false };
beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ delete: () => ({ eq: mocks.eq }) });
  mocks.eq.mockReturnValue({ select: () => ({ single: mocks.single }) });
  mocks.single.mockResolvedValue({ data: { id: resource.id }, error: null });
  mocks.storageFrom.mockReturnValue({ remove: mocks.remove });
  mocks.remove.mockResolvedValue({ error: null });
  render(<QueryClientProvider client={new QueryClient()}><DeleteResourceButton resource={resource} /></QueryClientProvider>);
});
afterEach(cleanup);
it("cancel leaves the link and its QR untouched", () => {
  fireEvent.click(screen.getByRole("button", { name: `Delete ${resource.title}` }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(mocks.from).not.toHaveBeenCalled();
  expect(mocks.remove).not.toHaveBeenCalled();
});
it("confirmation deletes only the selected platform link and uploaded QR", async () => {
  fireEvent.click(screen.getByRole("button", { name: `Delete ${resource.title}` }));
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith(["test/qr.png"]));
  expect(mocks.from).toHaveBeenCalledWith("resources");
  expect(mocks.eq).toHaveBeenCalledWith("id", resource.id);
  expect(mocks.storageFrom).toHaveBeenCalledWith("qr-codes");
});
it("a rejected deletion never removes the QR", async () => {
  mocks.single.mockResolvedValue({ data: null, error: { message: "Access denied" } });
  fireEvent.click(screen.getByRole("button", { name: `Delete ${resource.title}` }));
  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(mocks.single).toHaveBeenCalled());
  expect(mocks.remove).not.toHaveBeenCalled();
});
