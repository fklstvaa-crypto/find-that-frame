import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RICE Prioritization Tool — Prioritize with confidence" },
      {
        name: "description",
        content: "Calculate RICE scores, compare product features, and rank your backlog by priority.",
      },
      { property: "og:title", content: "RICE Prioritization Tool — Prioritize with confidence" },
      {
        property: "og:description",
        content: "Calculate RICE scores, compare product features, and rank your backlog by priority.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/rice/index.html"
      title="RICE Prioritization Tool"
      className="block h-dvh w-full border-0"
    />
  );
}
