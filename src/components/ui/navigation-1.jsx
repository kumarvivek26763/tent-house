import { useState } from "react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { NAV_LINKS, SECTION_IDS } from "@/data/navigationData";
import useActiveSection from "@/hooks/useActiveSection";

/**
 * BRAND LOGO
 * The official Vivek Tent House logo is the brand mark; it links back to the
 * hero. Shipped as a square <img> (object-contain) so it scales without
 * distortion at every breakpoint: 46px mobile, 56px in the sheet, 64px on
 * the desktop bar.
 */
const BrandLogo = ({ className, imgClass }) => (
  <a
    href="#home"
    className={cn("shrink-0", className)}
    aria-label="Vivek Tent House — go to top"
  >
    <img
      src="/Images/vivek-tent-house-logo.jpeg"
      alt="Vivek Tent House"
      width={1600}
      height={1600}
      loading="eager"
      decoding="async"
      className={cn(imgClass, "object-contain")}
    />
  </a>
);

/* Piece of the active state: the champagne hairline under the current item. */
const linkUnderline =
  "data-[active=true]:after:absolute data-[active=true]:after:inset-x-3 data-[active=true]:after:-bottom-px data-[active=true]:after:h-px data-[active=true]:after:bg-champagne";

/**
 * NAVBAR — updated for the real site: actual section anchors, the shared
 * navigation configuration (same source the Footer uses), the current
 * section highlighted with a champagne underline, a Plan Your Event CTA and
 * a mobile Sheet drawer whose links close the menu after navigation.
 */
export function Navigation1() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  return (
    <div className="relative w-full border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <BrandLogo imgClass="h-[46px] w-[46px] sm:h-14 sm:w-14 lg:h-16 lg:w-16" />

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Primary"
          >
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  data-active={isActive}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    "text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-neutral-50",
                    "data-[active=true]:text-white dark:data-[active=true]:text-white",
                    linkUnderline,
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center lg:flex">
          <Button
            asChild
            className="h-9 rounded-lg border border-champagne/45 bg-transparent px-4 text-xs font-medium uppercase tracking-[0.18em] text-champagne hover:bg-champagne hover:text-ink-950 dark:bg-transparent dark:text-champagne dark:hover:bg-champagne dark:hover:text-ink-950"
          >
            <a href="#contact">Plan Your Event</a>
          </Button>
        </div>

        <div className="lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 w-10 px-0 text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
              >
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[300px] flex-col gap-6 border-l border-neutral-200 bg-white p-6 text-neutral-900 sm:w-[400px] dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-50"
            >
              <div className="mb-2 flex items-center gap-3">
                <BrandLogo imgClass="h-14 w-14" />
              </div>
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>

              <nav
                className="flex flex-col gap-1"
                aria-label="Mobile navigation"
              >
                {NAV_LINKS.map((link) => {
                  const isActive = active === link.id;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      /* Closing the sheet anchors the scroll cleanly —
                         Radix portal focus then hands back to the page. */
                      onClick={() => setOpen(false)}
                      data-active={isActive}
                      className={cn(
                        "relative py-2 text-base font-medium transition-colors",
                        "text-neutral-900 dark:text-neutral-50",
                        "hover:text-champagne dark:hover:text-champagne",
                        "data-[active=true]:text-champagne dark:data-[active=true]:text-champagne",
                      )}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>

              <div className="mt-auto flex flex-col gap-3 border-t border-neutral-200 pt-6 dark:border-neutral-800">
                <Button
                  asChild
                  className="w-full justify-center rounded-lg border border-champagne/45 bg-transparent text-xs font-medium uppercase tracking-[0.18em] text-champagne hover:bg-champagne hover:text-ink-950 dark:bg-transparent dark:text-champagne dark:hover:bg-champagne dark:hover:text-ink-950"
                  onClick={() => setOpen(false)}
                >
                  <a href="#contact">Plan Your Event</a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
