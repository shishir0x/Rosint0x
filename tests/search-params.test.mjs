import assert from "node:assert/strict";
import { test } from "node:test";
import { readSearchParams, buildSearchUrl } from "../src/searchParams.js";

test("readSearchParams normalizes username and parses valid filter params", () => {
    const parsed = readSearchParams("?u=u/ExampleUser&tab=comments&from=2025-01-01&to=2025-06-01&sub=pics&nsfw=1&deleted=1&q=hello&sort=top");
    assert.deepEqual(parsed, {
        user: "ExampleUser",
        tab: "comments",
        dateFrom: "2025-01-01",
        dateTo: "2025-06-01",
        subreddit: "pics",
        nsfwOnly: true,
        deletedOnly: true,
        keywords: "hello",
        sortOrder: "top",
        dino: false,
    });
});

test("readSearchParams falls back safely on invalid tab or sort", () => {
    const parsed = readSearchParams("?u=spez&tab=invalid&sort=bogus");
    assert.equal(parsed.tab, "posts");
    assert.equal(parsed.sortOrder, "desc");
});

test("buildSearchUrl omits default params and preserves dino flag", () => {
    const url = buildSearchUrl("https://rosint0x.vercel.app/?dino", {
        user: "u/spez",
        tab: "posts",
        sortOrder: "desc",
        subreddit: "AskReddit",
        deletedOnly: true,
    });
    const parsed = new URL(url);
    assert.equal(parsed.searchParams.has("dino"), true);
    assert.equal(parsed.searchParams.get("u"), "spez");
    assert.equal(parsed.searchParams.get("sub"), "AskReddit");
    assert.equal(parsed.searchParams.get("deleted"), "1");
    assert.equal(parsed.searchParams.has("tab"), false);
    assert.equal(parsed.searchParams.has("sort"), false);
});
