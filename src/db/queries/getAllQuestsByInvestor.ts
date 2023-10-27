export const GET_QUESTS_BY_INVESTOR = `WITH investorQuests AS (
    WITH cte AS (
        SELECT
            l."loyaltyProjectId",
            "place",
            "earnedPoints"
        FROM (
            SELECT
                "loyaltyProjectId"
            FROM task_progress
            WHERE "earnedPoints" > 0
            GROUP BY "loyaltyProjectId"
        ) AS l
        RIGHT JOIN (
            SELECT
                tp."loyaltyProjectId",
                tp."investorId",
                SUM(tp."earnedPoints") AS "earnedPoints",
                ROW_NUMBER() OVER (
                    PARTITION BY tp."loyaltyProjectId" 
                    ORDER BY SUM(tp."earnedPoints") DESC, MAX(tp."completedAt") ASC, MAX(tp."createdDate") ASC
                ) AS "place"
            FROM task_progress AS tp
            WHERE tp."earnedPoints" > 0
            GROUP BY tp."loyaltyProjectId", tp."investorId"
        ) AS "subQuery" ON l."loyaltyProjectId" = "subQuery"."loyaltyProjectId"
        WHERE "subQuery"."investorId" = $1
    )
    SELECT *
    FROM cte
    JOIN loyalty_project AS tablex
    ON cte."loyaltyProjectId" = tablex."id"
  )
  SELECT investorQuests."loyaltyProjectId",
    investorQuests."place",
    investorQuests."earnedPoints",
    investorQuests."id",
    investorQuests."linkTitle",
    investorQuests."projectName",
    investorQuests."backgroundImage",
    investorQuests."previewImage",
    investorQuests."description",
    investorQuests."startAt",
    investorQuests."endAt",
    investorQuests."completed",
    investorQuests."claimingStartAt",
    investorQuests."claimingEndAt",
    investorQuests."socialDescription",
    investorQuests."title",
    investorQuests."sortOrder",
    investorQuests."featured",
    investorQuests."preview_img",
    investorQuests."visible",
    investorQuests."projectType",
    investorQuests."threshold",
    investorQuests."eligibleUsersCount",
    ldp."id" as "isWinner",
    MIN(loyalty_reward."startPlace") as "startPlace",
    MAX(loyalty_reward."endPlace") as "endPlace"
  FROM investorQuests
  LEFT JOIN lucky_draw_progress AS ldp
  ON investorQuests."loyaltyProjectId" = ldp."loyaltyProjectId" AND ldp."investorId" = $1
  JOIN loyalty_reward AS loyalty_reward
  ON investorQuests."loyaltyProjectId" = loyalty_reward."loyaltyProjectId"
  GROUP BY
    investorQuests."loyaltyProjectId",
    investorQuests."place",
    investorQuests."earnedPoints",
    investorQuests."id",
    investorQuests."linkTitle",
    investorQuests."projectName",
    investorQuests."backgroundImage",
    investorQuests."previewImage",
    investorQuests."description",
    investorQuests."startAt",
    investorQuests."endAt",
    investorQuests."completed",
    investorQuests."claimingStartAt",
    investorQuests."claimingEndAt",
    investorQuests."socialDescription",
    investorQuests."title",
    investorQuests."sortOrder",
    investorQuests."featured",
    investorQuests."preview_img",
    investorQuests."visible",
    investorQuests."projectType",
    investorQuests."threshold",
    investorQuests."eligibleUsersCount",
    ldp."id"`;
