import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";

export type SiteHeaderProps = {
  isDark: boolean;
  onToggleTheme: () => void;
};

const NAV_LINKS = [
  { href: "#playground", label: "Playground" },
  { href: "#gallery", label: "Gallery" },
  { href: "#docs", label: "API" },
];

export function SiteHeader({ isDark, onToggleTheme }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-[var(--border)] px-4 py-4 sm:px-6">
        <a href="#top" className="flex flex-col">
          <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
            openrise-hub
          </span>
          <span className="font-[var(--font-head)] text-lg leading-tight">react-three-text-fx</span>
        </a>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              className="text-sm font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://github.com/openrise-hub/react-three-text-fx"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            GitHub
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="brutal-press inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <div className="md:hidden">
            <Dialog open={menuOpen} onOpenChange={(next) => setMenuOpen(next)}>
              <DialogTrigger
                aria-label="Open navigation menu"
                className="brutal-press inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </DialogTrigger>
              <DialogBackdrop />
              <DialogContent className="mobile-drawer flex flex-col border-l border-[var(--border)] bg-[var(--card)] p-6 text-[var(--card-foreground)] shadow-[var(--shadow-lg)]">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                  <DialogTitle className="font-[var(--font-head)] text-base">
                    Navigation
                  </DialogTitle>
                  <DialogClose
                    aria-label="Close navigation menu"
                    className="brutal-press inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </DialogClose>
                </div>
                <nav className="mt-6 flex flex-col gap-2.5" aria-label="Mobile navigation">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="brutal-press flex min-h-[44px] items-center border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href="https://github.com/openrise-hub/react-three-text-fx"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="brutal-press flex min-h-[44px] items-center border border-[#000000] bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]"
                  >
                    GitHub repository
                  </a>
                </nav>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
    </>
  );
}
