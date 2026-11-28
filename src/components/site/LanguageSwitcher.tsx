import { Check, ChevronDown, Globe } from "lucide-react";
import { useLanguage, LANGUAGES, FlagIcon } from "@/lib/i18n";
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
      <div className={cn("pt-3", className)}>
        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code)}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer",
                  isSelected
                    ? "bg-[#F5C400] text-[#00381E] shadow-gold"
                    : "bg-white/10 text-white/90 hover:bg-white/20"
                )}
              >
                <span>{item.code.toUpperCase()}</span>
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
              "inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold transition-all hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C400] text-white cursor-pointer",
              className
            )}
            aria-label="Dil Değiştir / Change Language"
          >
            <FlagIcon code={language} className="h-3 w-4 rounded-xs shrink-0 object-cover shadow-xs" />
            <span className="uppercase tracking-wider font-extrabold text-[11px]">{currentOption.code}</span>
            <ChevronDown className="h-3 w-3 text-[#F5C400]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 bg-card text-foreground shadow-xl border border-primary/20 rounded-2xl p-1.5 z-50">
          <div className="px-2.5 py-1 text-[11px] font-bold text-primary uppercase tracking-wider">
            Dil / Language
          </div>
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <DropdownMenuItem
                key={item.code}
                onClick={() => setLanguage(item.code)}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2 text-xs rounded-xl cursor-pointer transition-colors font-medium",
                  isSelected ? "bg-[#005A32] text-white font-bold" : "hover:bg-[#F5C400]/20 hover:text-[#00381E] text-foreground"
                )}
              >
                <FlagIcon code={item.code} className="h-3.5 w-4.5 rounded-xs shrink-0 object-cover shadow-xs" />
                <div className="flex flex-col">
                  <span>{item.nativeName}</span>
                  <span className={cn("text-[10px]", isSelected ? "text-white/75" : "text-muted-foreground")}>{item.name}</span>
                </div>
                {isSelected && <Check className="ml-auto h-3.5 w-3.5 text-[#F5C400] shrink-0" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Default "header" variant — matches mobile app's warm yellow-tinted pill switcher
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-2 rounded-full border border-[#F5C400]/55 bg-[#FFF9DC] px-3.5 py-2 text-xs font-extrabold text-[#00381E] shadow-2xs transition-all hover:bg-[#F5C400] hover:border-[#F5C400] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A32]/30 cursor-pointer",
            className
          )}
          aria-label="Dil Seçimi / Select Language"
        >
          <FlagIcon code={language} className="h-3.5 w-4.5 rounded-xs shrink-0 object-cover shadow-2xs" />
          <span className="uppercase tracking-wider text-[11px] font-extrabold">{currentOption.code}</span>
          <ChevronDown className="h-3 w-3 text-[#005A32]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 bg-card text-foreground shadow-xl border border-[#DCE7E0] rounded-2xl p-1.5 z-50">
        <div className="px-2.5 py-1.5 text-[11px] font-bold text-[#005A32] uppercase tracking-wider border-b border-border/80 mb-1 flex items-center justify-between">
          <span>Dil Seçimi / Language</span>
          <Globe className="h-3.5 w-3.5 text-[#005A32]" />
        </div>
        {LANGUAGES.map((item) => {
          const isSelected = language === item.code;
          return (
            <DropdownMenuItem
              key={item.code}
              onClick={() => setLanguage(item.code)}
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-2 text-xs rounded-xl cursor-pointer transition-colors font-medium",
                isSelected
                  ? "bg-[#005A32] text-white font-bold shadow-xs"
                  : "hover:bg-[#F5C400]/20 hover:text-[#00381E] text-foreground"
              )}
            >
              <FlagIcon code={item.code} className="h-4 w-5 rounded-xs shrink-0 object-cover shadow-xs" />
              <div className="flex items-center gap-1.5">
                <span className="font-semibold">{item.nativeName}</span>
                <span className={cn("text-[10px]", isSelected ? "text-white/75" : "text-muted-foreground")}>
                  ({item.code.toUpperCase()})
                </span>
              </div>
              {isSelected && <Check className="ml-auto h-4 w-4 text-[#F5C400] shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
