export const GET_PARTICIPANTS = `
    SELECT
        COUNT(DISTINCT tp."investorId") as "participants"
    FROM task_progress as tp
    WHERE tp."loyaltyProjectId"=$1
`;

export const GET_PARTNER_PROJECT_PARTICIPANTS = `
    SELECT
	    COUNT(DISTINCT tp."investorId") AS participants
    FROM task_progress AS tp
	    LEFT JOIN loyalty_project AS lp ON tp."loyaltyProjectId"=lp."id"
	    LEFT JOIN loyalty_project_partner_projects_partner_project AS lppp ON lp."id"=lppp."loyaltyProjectId"
    WHERE lppp."partnerProjectId"=$1
`;

export const GET_PARTICIPATED_PROJECTS_COUNT = `
    SELECT
	    COUNT(DISTINCT tp."loyaltyProjectId") as "projectsCount"
    FROM task_progress as tp
    WHERE tp."investorId"=$1
`;

export const GET_EARNED_POINTS = `
    SELECT
        SUM(tp."earnedPoints") AS "totalPoints"
    FROM task_progress AS tp
    WHERE tp."loyaltyProjectId"=$1 AND tp."investorId"=$2
`;

export const GET_SCOREBOARD = `
    SELECT
        SUM(tp."earnedPoints") AS "earnedPoints",
        tp."investorId" AS "investorId",
        i."username" AS "investorUsername",
        wu."address" AS "investorAddress"
    FROM task_progress AS tp
        LEFT JOIN investor AS i ON i.id=tp."investorId"
        LEFT JOIN wallet_user AS wu ON wu."investorId"=tp."investorId"
    WHERE tp."loyaltyProjectId"=$1 AND tp."earnedPoints">0
    GROUP BY tp."investorId", i."username", wu."address"
    ORDER BY "earnedPoints" DESC, MAX(tp."completedAt") ASC, MAX(tp."createdDate") ASC
`;

export const GET_SCOREBOARD_PAGINATE = `
    SELECT
        SUM(tp."earnedPoints") AS "earnedPoints",
        tp."investorId" AS "investorId",
        i."username" AS "investorUsername",
        wu."address" AS "investorAddress"
    FROM task_progress AS tp
        LEFT JOIN investor AS i ON i.id=tp."investorId"
        LEFT JOIN wallet_user AS wu ON wu."investorId"=tp."investorId"
    WHERE tp."loyaltyProjectId"=$1 AND tp."earnedPoints">0
    GROUP BY tp."investorId", i."username", wu."address"
    ORDER BY "earnedPoints" DESC, MAX(tp."completedAt") ASC, MAX(tp."createdDate") ASC
    LIMIT $2 OFFSET $3
`;

export const GET_INVESTOR_SCOREBOARD_INFO = `
    SELECT
	    "place",
	    "investorAddress",
	    "earnedPoints"
    FROM (
        SELECT
		    tp."investorId" AS "investorId",
		    wu."address" AS "investorAddress",
		    SUM(tp."earnedPoints") AS "earnedPoints",
            ROW_NUMBER() OVER (
			    ORDER BY SUM(tp."earnedPoints") DESC, MAX(tp."completedAt") ASC, MAX(tp."createdDate") ASC
		    ) AS "place"
        FROM task_progress AS tp
		    LEFT JOIN investor AS i ON i.id=tp."investorId"
            LEFT JOIN wallet_user AS wu ON wu."investorId"=tp."investorId"
	    WHERE tp."loyaltyProjectId"=$1 AND tp."earnedPoints">0
	    GROUP BY tp."investorId", i."username", wu."address"
    ) AS "subQuery"
    WHERE "subQuery"."investorId"=$2
`;

export const getCountAndGroupByProjectIdsQuery = (loyaltyProjectIds: number[], days: number) =>
  `
    SELECT
	    tp."loyaltyProjectId" AS "loyaltyProjectId",
	    COUNT(DISTINCT tp."investorId") as "count"
    FROM task_progress AS tp
    WHERE tp."loyaltyProjectId" IN (${loyaltyProjectIds.length ? loyaltyProjectIds : [0]})
	    AND "createdDate" > NOW() - interval '${days} DAYS'
    GROUP BY tp."loyaltyProjectId";
  `;

export const getRandomForLuckyDrawQuery = (excludedInvestorIds: number[]) => `
    SELECT
	    "subQuery"."loyaltyProjectId" AS "loyaltyProjectId",
	    "subQuery"."investorId" AS "investorId"
    FROM (
	    SELECT
		    tp."loyaltyProjectId" AS "loyaltyProjectId",
		    tp."investorId" AS "investorId",
		    SUM(tp."earnedPoints") AS "earnedPoints"
	    FROM task_progress AS tp
	    WHERE tp."loyaltyProjectId"=$1
		    ${excludedInvestorIds.length ? `AND tp."investorId" NOT IN (${excludedInvestorIds})` : ''}
	    GROUP BY tp."investorId", tp."loyaltyProjectId"
	    ORDER BY RANDOM()
    ) AS "subQuery"
    WHERE "subQuery"."earnedPoints">=$2
    LIMIT $3
`;
