import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import SaveStoryButton, { setStorySaved } from "./SaveStoryButton";

afterEach(() => vi.unstubAllGlobals());

describe("saved stories", () => {
  it("only displays the controls to signed-in readers and shows the saved state", () => {
    expect(renderToStaticMarkup(createElement(SaveStoryButton, { articleId: "one" }))).toBe("");
    expect(renderToStaticMarkup(createElement(SaveStoryButton, {
      articleId: "one", token: "session", initiallySaved: true,
    }))).toContain("Remove from My Private News");
  });

  it("saves and removes a story using the reader's session", async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetch);
    await setStorySaved("session", "one", true);
    await setStorySaved("session", "one", false);
    expect(fetch).toHaveBeenNthCalledWith(1, "/api/me/saved-stories/one", {
      method: "PUT", headers: { Authorization: "Bearer session" },
    });
    expect(fetch).toHaveBeenNthCalledWith(2, "/api/me/saved-stories/one", {
      method: "DELETE", headers: { Authorization: "Bearer session" },
    });
  });
});
