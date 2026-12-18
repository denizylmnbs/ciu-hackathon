import { View } from "react-native";
import { setLang, useLang, type Lang } from "../i18n";
import { colors as c, radius } from "../theme";
import { Label, row, Tap } from "./ui";

const options: [Lang, string][] = [
  ["tr", "Türkçe"],
  ["en", "English"],
];

/** Türkçe / English seçici. Seçim cihazda saklanır. */
export function LanguageSwitch() {
  const lang = useLang();
  return (
    <View
      accessibilityRole="radiogroup"
      style={{ ...row, gap: 4, alignSelf: "flex-start", padding: 4, borderRadius: radius.md, backgroundColor: c.pale }}
    >
      {options.map(([value, name]) => {
        const selected = lang === value;
        return (
          <Tap
            key={value}
            label={name}
            onPress={() => setLang(value)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: radius.md - 4,
              backgroundColor: selected ? c.primary : "transparent",
            }}
          >
            <Label weight="heavy" size={14} color={selected ? c.card : c.primary}>
              {name}
            </Label>
          </Tap>
        );
      })}
    </View>
  );
}
