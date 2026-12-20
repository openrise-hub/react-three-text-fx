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
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <a href="#top" className="flex items-center gap-3">
          <span
            className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#000000] bg-[var(--primary)] font-[var(--font-head)] text-sm text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]"
            aria-hidden="true"
          >
            3D
          </span>
          <span className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
              openrise-hub
            </span>
            <span className="font-[var(--font-head)] text-lg leading-none">
              react-three-text-fx
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-5 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] underline-offset-4 hover:underline"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://github.com/openrise-hub/react-three-text-fx"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] underline-offset-4 hover:underline"
          >
            GitHub
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="brutal-press inline-flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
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
                className="brutal-press inline-flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </DialogTrigger>
              <DialogBackdrop />
              <DialogContent className="mobile-drawer flex flex-col border-l-2 border-[var(--border)] bg-[var(--card)] p-6 text-[var(--card-foreground)] shadow-[var(--shadow-lg)]">
                <div className="flex items-center justify-between border-b-2 border-[var(--border)] pb-4">
                  <DialogTitle className="font-[var(--font-head)] text-base uppercase">
                    Navigation
                  </DialogTitle>
                  <DialogClose
                    aria-label="Close navigation menu"
                    className="brutal-press inline-flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </DialogClose>
                </div>
                <nav className="mt-6 flex flex-col gap-3" aria-label="Mobile navigation">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="brutal-press flex min-h-[44px] items-center border-2 border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-bold uppercase tracking-wider text-[var(--foreground)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href="https://github.com/openrise-hub/react-three-text-fx"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="brutal-press flex min-h-[44px] items-center border-2 border-[var(--border)] bg-[var(--primary)] px-4 text-sm font-bold uppercase tracking-wider text-[var(--primary-foreground)]"
                  >
                    GitHub Repository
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
