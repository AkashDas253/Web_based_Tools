const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", "thousand", "million", "billion", "trillion"];

function threeDigitsToWords(n) {
  let str = "";
  if (n >= 100) {
    str += `${ONES[Math.floor(n / 100)]} hundred`;
    n %= 100;
    if (n > 0) str += " ";
  }
  if (n >= 20) {
    str += TENS[Math.floor(n / 10)];
    if (n % 10 > 0) str += `-${ONES[n % 10]}`;
  } else if (n > 0) {
    str += ONES[n];
  }
  return str;
}

export function numberToWords(number) {
  if (typeof number !== "number" || !Number.isFinite(number)) {
    throw new Error("number must be a finite number");
  }
  if (Math.abs(number) >= 1e15) {
    throw new Error("number is too large to convert (limit: under one quadrillion)");
  }
  const negative = number < 0;
  const whole = Math.floor(Math.abs(number));
  const cents = Math.round((Math.abs(number) - whole) * 100);

  let words;
  if (whole === 0) {
    words = "zero";
  } else {
    const groups = [];
    let n = whole;
    while (n > 0) {
      groups.push(n % 1000);
      n = Math.floor(n / 1000);
    }
    const parts = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      if (groups[i] === 0) continue;
      const groupWords = threeDigitsToWords(groups[i]);
      parts.push(SCALES[i] ? `${groupWords} ${SCALES[i]}` : groupWords);
    }
    words = parts.join(" ");
  }

  let result = (negative ? "negative " : "") + words;
  if (cents > 0 || Number.isInteger(number) === false) {
    result += ` and ${String(cents).padStart(2, "0")}/100`;
  }
  return result;
}
