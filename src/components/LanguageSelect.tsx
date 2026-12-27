import { Select } from "@radix-ui/themes";
import { type Locale, LOCALE_NAMES, LOCALES } from "@/lib/i18n";
import { saveLocale } from "@/lib/store";
import { useApp } from "./AppProvider";

export function LanguageSelect() {
  const { locale, t } = useApp();
  return (
    <Select.Root
      size="3"
      value={locale}
      onValueChange={(next) => {
        saveLocale(next as Locale);
        const { pathname } = window.location;
        window.location.assign(pathname.replace(/^\/[^/]+/, `/${next}`));
      }}
    >
      <Select.Trigger aria-label={t.settings.language} style={{ height: "3.5rem", fontSize: "1.25rem" }} />
      <Select.Content position="popper">
        {LOCALES.map((option) => (
          <Select.Item
            key={option}
            value={option}
            lang={option}
            style={{ height: "3rem", fontSize: "1.25rem" }}
          >
            {LOCALE_NAMES[option]}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}
