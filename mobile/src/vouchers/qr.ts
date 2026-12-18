import qrcode from "qrcode-generator";

export function encodeVoucherQr(code: string) {
  const qr = qrcode(0, "M");
  qr.addData(code);
  qr.make();

  const size = qr.getModuleCount();
  const darkRuns: { row: number; start: number; length: number }[] = [];
  for (let row = 0; row < size; row++) {
    let start = 0;
    while (start < size) {
      if (!qr.isDark(row, start)) {
        start++;
        continue;
      }
      let end = start + 1;
      while (end < size && qr.isDark(row, end)) end++;
      darkRuns.push({ row, start, length: end - start });
      start = end;
    }
  }
  return { size, darkRuns };
}
