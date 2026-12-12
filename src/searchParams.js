import { normalizeUsername } from "./normalizeUsername.js";

const VALID_TABS = new Set(["posts", "comments"]);
const VALID_SORTS = new Set(["desc", "asc", "top"]);

export function readSearchParams(search = "") {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    const sort = params.get("sort");
    return {
        user: normalizeUsername(params.get("u")),
        tab: VALID_TABS.has(tab) ? tab : "posts",
        dateFrom: params.get("from") || "",
        dateTo: params.get("to") || "",
        subreddit: params.get("sub") || "",
        nsfwOnly: params.get("nsfw") === "1" || params.get("nsfw") === "true",
        deletedOnly: params.get("deleted") === "1" || params.get("deleted") === "true",
        keywords: params.get("q") || "",
        sortOrder: VALID_SORTS.has(sort) ? sort : "desc",
        dino: params.has("dino"),
    };
}

export function buildSearchUrl(href, {
    user = "",
    tab = "posts",
    dateFrom = "",
    dateTo = "",
    subreddit = "",
    nsfwOnly = false,
    deletedOnly = false,
    keywords = "",
    sortOrder = "desc",
} = {}) {
    const url = new URL(href);
    const dino = url.searchParams.has("dino");
    url.search = "";
    if (dino) url.searchParams.set("dino", "");
    const cleanUser = normalizeUsername(user);
    if (cleanUser) url.searchParams.set("u", cleanUser);
    if (tab && tab !== "posts" && VALID_TABS.has(tab)) url.searchParams.set("tab", tab);
    if (dateFrom) url.searchParams.set("from", dateFrom);
    if (dateTo) url.searchParams.set("to", dateTo);
    if (subreddit?.trim()) url.searchParams.set("sub", subreddit.trim());
    if (nsfwOnly) url.searchParams.set("nsfw", "1");
    if (deletedOnly) url.searchParams.set("deleted", "1");
    if (keywords?.trim()) url.searchParams.set("q", keywords.trim());
    if (sortOrder && sortOrder !== "desc" && VALID_SORTS.has(sortOrder)) url.searchParams.set("sort", sortOrder);
    return url.toString();
}
