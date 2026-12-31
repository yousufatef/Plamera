const pounds = new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP" });

export function formatMoney(amount: bigint) {
  const absolute = amount < BigInt(0) ? -amount : amount;
  const parts = pounds.formatToParts(absolute / BigInt(100));
  const fraction = new Intl.NumberFormat("ar-EG", { minimumIntegerDigits: 2, useGrouping: false })
    .format(absolute % BigInt(100));
  const formatted = parts.map((part) => part.type === "fraction" ? fraction : part.value).join("");
  return amount < BigInt(0) ? "−" + formatted : formatted;
}
