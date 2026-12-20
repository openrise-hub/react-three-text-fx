import { Input } from "@ui-sdk/react/input";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { toast } from "@ui-sdk/react/toast";
import { Copy, ExternalLink, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { apiDocs } from "@/components/landing/constants";
import { Button } from "@/components/retroui/Button";
import { EFFECT_CATEGORIES, type EffectCategory } from "@/lib/presets";

const DOC_CATEGORY_COUNTS: Record<EffectCategory, number> = EFFECT_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.value] =
      item.value === "all"
        ? apiDocs.length
        : apiDocs.filter((doc) => doc.category === item.value).length;
    return acc;
  },
  {} as Record<EffectCategory, number>,
);

export function ComponentsSection() {
  const [category, setCategory] = useState<EffectCategory>("all");
  const [query, setQuery] = useState("");
  const [activeDoc, setActiveDoc] = useState<string>(apiDocs[0].name);

  const filteredDocs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return apiDocs.filter((doc) => {
      if (category !== "all" && doc.category !== category) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        doc.name.toLowerCase().includes(normalized) ||
        doc.summary.toLowerCase().includes(normalized) ||
        doc.category.toLowerCase().includes(normalized)
      );
    });
  }, [category, query]);

  const resolvedActiveDoc = filteredDocs.some((doc) => doc.name === activeDoc)
    ? activeDoc
    : (filteredDocs[0]?.name ?? "");

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(
        "npm install react-three-text-fx three @react-three/fiber",
      );
      toast.success("Install command copied");
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <section id="docs" className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-14 sm:px-6 lg:py-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
            API Reference
          </p>
          <h2 className="mt-1 font-[var(--font-head)] text-3xl uppercase sm:text-4xl">
            Component Props & Handles
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleCopyInstall}>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy Install
          </Button>
          <a
            href="https://www.npmjs.com/package/react-three-text-fx"
            target="_blank"
            rel="noreferrer"
            className="brutal-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[var(--border)] bg-[var(--secondary)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--secondary-foreground)] shadow-[var(--shadow-sm)]"
          >
            npm Package
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="mt-8 min-w-0 border-2 border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-md)]">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <fieldset
            aria-label="Filter API docs by category"
            className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
          >
            {EFFECT_CATEGORIES.map((item) => {
              const active = category === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(item.value);
                    const nextDoc =
                      item.value === "all"
                        ? apiDocs[0]
                        : apiDocs.find((doc) => doc.category === item.value);
                    if (nextDoc) {
                      setActiveDoc(nextDoc.name);
                    }
                  }}
                  className={`brutal-press min-h-[36px] cursor-pointer border-2 px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                    active
                      ? "border-[#000000] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--card)]"
                  }`}
                >
                  {item.label}{" "}
                  <span className="tabular-nums opacity-75">
                    ({DOC_CATEGORY_COUNTS[item.value]})
                  </span>
                </button>
              );
            })}
          </fieldset>

          <div className="relative w-full min-w-0 md:max-w-[240px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="docs-component-search"
              aria-label="Filter API reference"
              value={query}
              placeholder="Search components..."
              onChange={(event) => setQuery(event.currentTarget.value)}
              className="min-h-[38px] w-full border-2 border-[var(--border)] bg-[var(--surface)] pl-9 pr-9 text-xs font-bold uppercase tracking-wider text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear API search"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {filteredDocs.length > 0 ? (
          <Tabs
            value={resolvedActiveDoc}
            onValueChange={(next) => {
              if (typeof next === "string") {
                setActiveDoc(next);
              }
            }}
          >
            <TabsList aria-label="Component API tabs" className="flex flex-wrap gap-1.5">
              {filteredDocs.map((doc) => (
                <TabsTab key={doc.name} value={doc.name}>
                  {doc.name}
                </TabsTab>
              ))}
            </TabsList>

            {filteredDocs.map((doc) => (
              <TabsPanel key={doc.name} value={doc.name} className="mt-5">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <p className="text-sm text-[var(--muted-foreground)]">{doc.summary}</p>
                  <span className="w-fit border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-semibold">
                    Ref: {doc.handle}
                  </span>
                </div>

                <div className="mt-4 overflow-x-auto border-2 border-[var(--border)]">
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b-2 border-[var(--border)] bg-[var(--surface)] text-xs uppercase tracking-wider">
                        <th className="px-4 py-3 font-bold">Prop</th>
                        <th className="px-4 py-3 font-bold">Type</th>
                        <th className="px-4 py-3 font-bold">Default</th>
                        <th className="px-4 py-3 font-bold">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.props.map((prop) => (
                        <tr
                          key={prop.name}
                          className="border-b border-[var(--border)] last:border-b-0"
                        >
                          <td className="px-4 py-3 font-mono text-xs font-bold">{prop.name}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[var(--muted-foreground)]">
                            {prop.type}
                          </td>
                          <td className="tabular-nums px-4 py-3 font-mono text-xs">
                            {prop.defaultValue}
                          </td>
                          <td className="px-4 py-3 text-xs text-[var(--muted-foreground)]">
                            {prop.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsPanel>
            ))}
          </Tabs>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
            <span>No components match &ldquo;{query.trim()}&rdquo;</span>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Clear Filter
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
