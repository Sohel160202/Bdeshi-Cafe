export function normalizeRewardsMobile(value: string) {
  const digits = value.replace(/[০-৯]/g, digit => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    .replace(/[\s()+-]/g, "").replace(/^(?:00)?880/, "0");
  return /^01[3-9][0-9]{8}$/.test(digits) ? digits : null;
}
