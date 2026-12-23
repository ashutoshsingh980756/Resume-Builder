import { act, renderHook } from "@testing-library/react";
import { useResumeDraft } from "./useResumeDraft";
import { resumeMockData } from "./sample";

const mockReplace = jest.fn();
const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace, refresh: mockRefresh }),
}));

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

it("saves once, updates with the server version and retains edits on conflict", async () => {
  const draft = { title: "Design", templateId: "modern", content: resumeMockData } as const;
  const fetchMock = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "first", version: 1 }) })
    .mockResolvedValueOnce({ ok: false, json: async () => ({ message: "Newer version" }) });
  global.fetch = fetchMock;
  const { result } = renderHook(() => useResumeDraft(draft));
  await act(() => result.current.save());
  expect(mockReplace).toHaveBeenCalledWith("/resumes/first/edit");
  expect(fetchMock).toHaveBeenCalledWith("/api/resumes", expect.objectContaining({ method: "POST" }));
  act(() => result.current.change({ title: "New" }));
  await act(() => result.current.save());
  expect(fetchMock).toHaveBeenLastCalledWith("/api/resumes/first", expect.objectContaining({ method: "PUT" }));
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ ...draft, title: "New", version: 1 });
  expect(result.current.dirty).toBe(true);
  expect(result.current.draft.title).toBe("New");
  expect(result.current.message).toBe("Newer version");
});

it("recovers interrupted input only for the owner and pauses on a newer server version", () => {
  const initial = { id: "first", version: 1, title: "Server", templateId: "modern", content: resumeMockData } as const;
  const editor = renderHook(() => useResumeDraft(initial, "owner"));
  act(() => editor.result.current.change({ title: "Local" }));
  editor.unmount();
  const other = renderHook(() => useResumeDraft(initial, "other"));
  expect(other.result.current.draft.title).toBe("Server");
  const restored = renderHook(() => useResumeDraft({ ...initial, version: 2 }, "owner"));
  expect(restored.result.current.draft.title).toBe("Local");
  expect(restored.result.current.conflict).toBe(true);
  sessionStorage.clear();
});

it("undoes and redoes session edits without reverting the server version", async () => {
  const initial = { id: "abc", version: 4, title: "A", templateId: "classic", content: resumeMockData } as const;
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "abc", version: 5 }) });
  const { result } = renderHook(() => useResumeDraft(initial));
  act(() => result.current.change({ title: "B" }));
  await act(() => result.current.save());
  act(() => result.current.undo());
  expect(result.current.draft.title).toBe("A");
  expect(result.current.record?.version).toBe(5);
  act(() => result.current.redo());
  expect(result.current.draft.title).toBe("B");
  act(() => result.current.undo());
  act(() => result.current.change({ title: "C" }));
  expect(result.current.canRedo).toBe(false);
});
