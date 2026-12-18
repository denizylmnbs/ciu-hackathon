import type { Voucher } from "../api/types";

export function groupVouchers(vouchers: Voucher[]) {
  const groups = new Map<string, Voucher[]>();
  for (const voucher of vouchers) {
    const key = `${voucher.status}:${voucher.reward.id}`;
    const group = groups.get(key);
    if (group) group.push(voucher);
    else groups.set(key, [voucher]);
  }
  return Array.from(groups.values());
}
