import { buildSearchIndex } from "@/lib/search";

// Static JSON (prerendered at build): the search palette fetches it the first time it opens.
export async function GET() {
  return Response.json(buildSearchIndex());
}
