import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { toast } from "@ui-sdk/react/toast";
import { Copy, ExternalLink } from "lucide-react";
import { apiDocs } from "@/components/landing/constants";
import { Button } from "@/components/retroui/Button";

export function ComponentsSection() {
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
        <Tabs defaultValue="ExplodingText">
          <TabsList aria-label="Component API tabs">
            {apiDocs.map((doc) => (
              <TabsTab key={doc.name} value={doc.name}>
                {doc.name}
              </TabsTab>
            ))}
          </TabsList>

          {apiDocs.map((doc) => (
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
      </div>
    </section>
  );
}
