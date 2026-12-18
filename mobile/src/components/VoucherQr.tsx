import { useMemo } from "react";
import { View } from "react-native";
import { encodeVoucherQr } from "../vouchers/qr";

const quietZone = 4;

export function VoucherQr({ code }: { code: string }) {
  const qr = useMemo(() => {
    try {
      return encodeVoucherQr(code);
    } catch {
      return null;
    }
  }, [code]);

  if (!qr) return null;
  const fullSize = qr.size + quietZone * 2;
  const pixel = Math.max(1, Math.floor(160 / fullSize));
  const width = fullSize * pixel;

  return (
    <View style={{ width, height: width, backgroundColor: "#fff" }}>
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
  );
}
