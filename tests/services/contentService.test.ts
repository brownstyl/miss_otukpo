import { beforeEach, describe, expect, it } from "vitest";
import { getFounder, updateFounder } from "@/services/founderService";
import { listAllNews, saveNews } from "@/services/newsService";
import { freshSeed } from "./helpers";

describe("admin content services", () => {
  beforeEach(() => freshSeed());

  it("lists drafts and published posts for the admin", async () => {
    const posts = await listAllNews();

    expect(posts).toHaveLength(4);
    expect(posts.some((post) => post.status === "draft")).toBe(true);
    expect(posts.some((post) => post.status === "published")).toBe(true);
  });

  it("creates a post and rejects a duplicate slug", async () => {
    const created = await saveNews(
      {
        slug: "new-sample-post",
        title: "New sample post",
        excerpt: "A sample excerpt for the prototype.",
        body: "A sample body that is long enough for the prototype post.",
        status: "draft",
      },
      "usr_000",
    );
    expect(created.status).toBe("draft");

    await expect(
      saveNews(
        {
          slug: "new-sample-post",
          title: "Duplicate slug",
          excerpt: "A sample excerpt for the duplicate.",
          body: "A sample body that is long enough for the duplicate post.",
          status: "draft",
        },
        "usr_000",
      ),
    ).rejects.toThrow(/slug/i);
  });

  it("updates the founder and clears the placeholder flag", async () => {
    const updated = await updateFounder(
      {
        name: "Real Founder",
        title: "Founder, Miss Otukpo",
        bio: "A real founder biography supplied for the prototype test.",
      },
      "usr_000",
    );

    expect(updated.isPlaceholder).toBe(false);
    expect((await getFounder()).name).toBe("Real Founder");
  });
});
