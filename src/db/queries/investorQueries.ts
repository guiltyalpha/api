export namespace InvestorQueries {
  export const getWithRecentActivity = (investorIDs: number[]) => `
    SELECT *
    FROM investor
    WHERE id IN (${investorIDs.join(',')})
    AND lastActivity >= $1;
  `;
}
