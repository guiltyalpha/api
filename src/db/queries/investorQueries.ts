export namespace InvestorQueries {
  export const getWithRecentActivity = (investorIDs: number[]) => `
    SELECT *
    FROM investor
    WHERE id IN (${investorIDs.join(',')})
    AND lastActivity >= $1;
  `;

  export const getLevelByInvestorId = (investorId: number) => `
    SELECT *
    FROM experience_level el
    WHERE (
      SELECT SUM(ep."earnedPoints")
      FROM experience_progress ep
      WHERE ep."investorId" = ${investorId}
    ) BETWEEN el."pointsFrom" AND el."pointsTo"
    LIMIT 1;
  `;
}
