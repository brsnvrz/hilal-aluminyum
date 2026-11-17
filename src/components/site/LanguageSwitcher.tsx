import { Check, ChevronDown, Globe } from "lucide-react";
import { useLanguage, LANGUAGES, FlagIcon, type Language } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  variant?: "header" | "topbar" | "mobile";
  className?: string;
}

export function LanguageSwitcher({ variant = "header", className }: LanguageSwitcherProps) {
  const { language, setLanguage, currentOption } = useLanguage();

  if (variant === "mobile") {
    return (
      <div className={cn("pt-2 pb-1 border-t border-border mt-2", className)}>
        <p className="text-xs font-bold uppercase tracking-wider text-primary px-2 mb-2 flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5" /> Dil Seçimi / Language
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                onClick={() => setLanguage(item.code)}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-all text-left",
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-muted/70 text-foreground hover:bg-brand-yellow/20 hover:text-primary"
                )}
              >
                <FlagIcon code={item.code} className="h-3.5 w-4.5 rounded-xs shrink-0 object-cover shadow-2xs" />
                <span className="truncate">{item.nativeName}</span>
                {isSelected && <Check className="ml-auto h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === "topbar") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-yellow text-white hover:text-brand-yellow",
              className
            )}
            aria-label="Dil Değiştir / Change Language"
          >
            <FlagIcon code={language} className="h-3 w-4 rounded-xs shrink-0 object-cover shadow-xs" />
            <span className="uppercase tracking-wider font-bold text-[11px]">{currentOption.code}</span>
            <ChevronDown className="h-3 w-3 opacity-80" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 bg-card text-foreground shadow-xl border border-primary/20 rounded-lg p-1.5 z-50">
          <div className="px-2 py-1 text-[11px] font-bold text-primary uppercase tracking-wider">
            Dil / Language
          </div>
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <DropdownMenuItem
                key={item.code}
                onClick={() => setLanguage(item.code)}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-1.5 text-xs rounded-md cursor-pointer transition-colors font-medium",
                  isSelected ? "bg-primary text-primary-foreground font-bold" : "hover:bg-brand-yellow/15 hover:text-primary text-foreground"
                )}
              >
                <FlagIcon code={item.code} className="h-3.5 w-4.5 rounded-xs shrink-0 object-cover shadow-xs" />
                <div className="flex flex-col">
                  <span>{item.nativeName}</span>
                  <span className={cn("text-[10px]", isSelected ? "text-primary-foreground/75" : "text-muted-foreground")}>{item.name}</span>
                </div>
                {isSelected && <Check className="ml-auto h-3.5 w-3.5 shrink-0" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Default "header" variant - stylized with Hilal green border and brand yellow accents
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-card/90 px-3 py-1.5 text-xs font-bold text-primary shadow-xs transition-all hover:bg-brand-yellow/15 hover:border-brand-yellow/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
            className
          )}
          aria-label="Dil Seçimi / Select Language"
        >
          <FlagIcon code={language} className="h-3.5 w-4.5 rounded-xs shrink-0 object-cover shadow-2xs" />
          <span className="uppercase tracking-wider text-[11px] font-extrabold">{currentOption.code}</span>
          <ChevronDown className="h-3 w-3 text-primary/70" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 bg-card text-foreground shadow-xl border border-primary/20 rounded-xl p-1.5 z-50">
        <div className="px-2.5 py-1.5 text-[11px] font-bold text-primary uppercase tracking-wider border-b border-border/80 mb-1 flex items-center justify-between">
          <span>Dil Seçimi / Language</span>
          <Globe className="h-3.5 w-3.5 text-primary" />
        </div>
        {LANGUAGES.map((item) => {
          const isSelected = language === item.code;
          return (
            <DropdownMenuItem
              key={item.code}
              onClick={() => setLanguage(item.code)}
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-2 text-xs rounded-lg cursor-pointer transition-colors font-medium",
                isSelected
                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                  : "hover:bg-brand-yellow/15 hover:text-primary text-foreground"
              )}
            >
              <FlagIcon code={item.code} className="h-4 w-5 rounded-xs shrink-0 object-cover shadow-xs" />
              <div className="flex items-center gap-1.5">
                <span className="font-semibold">{item.nativeName}</span>
                <span className={cn("text-[10px]", isSelected ? "text-primary-foreground/80" : "text-muted-foreground")}>({item.code.toUpperCase()})</span>
              </div>
              {isSelected && <Check className="ml-auto h-4 w-4 text-primary-foreground shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
