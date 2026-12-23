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
