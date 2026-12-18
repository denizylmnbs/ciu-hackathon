import { colors } from "../theme";
import { USE_MOCKS } from "../config";
import { useMemo } from "react";
import { View, useWindowDimensions } from "react-native";
import { Text } from "../i18n";
import { encodeVoucherQr } from "../vouchers/qr";

const quietZone = 4;

export function VoucherQr({ code, event = false, compact = false }: { code: string; event?: boolean; compact?: boolean }) {
  const available = useWindowDimensions().width - 128;
  const qr = useMemo(() => {
    try {
      return encodeVoucherQr(code);
    } catch {
      return null;
    }
  }, [code]);

  if (!qr) return <Text accessibilityRole="alert">QR gösterilemedi. Tekrar dene.</Text>;
  const fullSize = qr.size + quietZone * 2;
  const pixel = Math.max(1, Math.floor(Math.min(available, compact ? 110 : event ? 248 : 210) / fullSize));
  const width = fullSize * pixel;

  return (
    <View
      style={{
        alignSelf: "center",
        alignItems: "center",
        backgroundColor: "#fff",
        borderColor: colors.text,
        borderWidth: 2,
        borderRadius: 18,
        padding: compact ? 6 : 18,
      }}
    >
      {USE_MOCKS && !compact && <Text style={{ color: colors.warn, backgroundColor: colors.warnBg }}>DEMO</Text>}
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={event ? "Etkinlik QR kodu" : "Aktif fişin QR kodu"}
        style={{ width, height: width, backgroundColor: "#fff" }}
      >
        {qr.darkRuns.map(({ row, start, length }) => (
          <View
            key={`${row}:${start}`}
            style={{
              position: "absolute",
              top: (row + quietZone) * pixel,
              left: (start + quietZone) * pixel,
              width: length * pixel,
              height: pixel,
              backgroundColor: "#000",
            }}
          />
        ))}
      </View>
    </View>
  );
}
