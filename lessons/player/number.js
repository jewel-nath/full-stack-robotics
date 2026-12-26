// The number that somebody types into a field, in any way that people write it.

const GROUPED = /^[1-9]\d{0,2}(?:,\d{2,3})*,\d{3}(?:\.\d+)?$/; // the whole of it: 2,200 and 1,234,567, and 5,00,000 as in Bangladesh

/**
 * With Bangla digits too, and with gaps between the digits: "500 000". A comma parts the thousands only where the whole number is written that way.
 * Else it is a point: "3,5" and "0,500". NaN when it is no number.
 */
export function number(typed) {
  const plain = typed.trim().replace(/[০-৯]/g, (one) => "০১২৩৪৫৬৭৮৯".indexOf(one)).replace(/(\d)\s+(?=\d)/g, "$1");
  return parseFloat(GROUPED.test(plain) ? plain.replaceAll(",", "") : plain.replace(",", "."));
}
