function parseDate(value, label) {
  if (!value || !String(value).trim()) throw new Error(`Enter ${label}.`);
  const d = new Date(String(value).trim());
  if (isNaN(d.getTime())) throw new Error(`Could not parse ${label}.`);
  return d;
}

export function calculateAge({ birthDate, asOf }) {
  const birth = parseDate(birthDate, "the birth date");
  const reference = asOf && String(asOf).trim() ? parseDate(asOf, "the reference date") : new Date();
  if (birth > reference) throw new Error("Birth date must be before the reference date.");

  let years = reference.getFullYear() - birth.getFullYear();
  let months = reference.getMonth() - birth.getMonth();
  let days = reference.getDate() - birth.getDate();

  if (days < 0) {
    const prevMonth = new Date(reference.getFullYear(), reference.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor((reference.getTime() - birth.getTime()) / 86400000);

  const nextBirthday = new Date(reference.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBirthday < reference) {
    nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
  }
  const daysToNextBirthday = Math.ceil((nextBirthday.getTime() - reference.getTime()) / 86400000);

  return { years, months, days, totalDays, daysToNextBirthday, nextBirthday };
}
