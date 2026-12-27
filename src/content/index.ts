import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "./types";
import da from "./da";
import de from "./de";
import en from "./en";
import es from "./es";
import fr from "./fr";
import nb from "./nb";
import nl from "./nl";
import sv from "./sv";

export const dictionaries: Record<Locale, Dictionary> = { en, nb, sv, da, de, nl, fr, es };
