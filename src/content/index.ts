import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "./types";
import da from "./da";
import de from "./de";
import en from "./en";
import es from "./es";
import fi from "./fi";
import fr from "./fr";
import it from "./it";
import nb from "./nb";
import nl from "./nl";
import nn from "./nn";
import pl from "./pl";
import pt from "./pt";
import sv from "./sv";
import tr from "./tr";
import uk from "./uk";

export const dictionaries: Record<Locale, Dictionary> = {
  da,
  de,
  en,
  es,
  fr,
  it,
  nl,
  nb,
  nn,
  pl,
  pt,
  fi,
  sv,
  tr,
  uk,
};
