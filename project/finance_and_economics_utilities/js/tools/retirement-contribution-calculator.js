export function calculateRetirementContribution({
  annualIncome,
  contributionPct,
  employerMatchPct = 0,
  employerMatchCapPct = 0,
  annualContributionLimit = null,
}) {
  if (typeof annualIncome !== "number" || !Number.isFinite(annualIncome) || annualIncome < 0) {
    throw new Error("annual income must be a non-negative number");
  }
  if (typeof contributionPct !== "number" || !Number.isFinite(contributionPct) || contributionPct < 0) {
    throw new Error("contribution percent must be a non-negative number");
  }
  const matchPct = Number(employerMatchPct) || 0;
  const matchCapPct = Number(employerMatchCapPct) || 0;
  if (matchPct < 0 || matchCapPct < 0) throw new Error("employer match values must be non-negative");

  let employeeContribution = (contributionPct / 100) * annualIncome;
  let cappedByLimit = false;
  if (annualContributionLimit !== null && annualContributionLimit !== undefined && annualContributionLimit !== "") {
    const limit = Number(annualContributionLimit);
    if (!Number.isFinite(limit) || limit < 0) throw new Error("contribution limit must be a non-negative number");
    if (employeeContribution > limit) {
      employeeContribution = limit;
      cappedByLimit = true;
    }
  }

  const matchableContribution = Math.min(employeeContribution, (matchCapPct / 100) * annualIncome);
  const employerMatch = matchableContribution * (matchPct / 100);

  return {
    employeeContribution,
    employerMatch,
    totalContribution: employeeContribution + employerMatch,
    cappedByLimit,
  };
}
