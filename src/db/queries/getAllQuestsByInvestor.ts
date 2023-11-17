export const generateGetQuests = function (contractType, status, search: string, visible: boolean): string {
  return `WITH result as (
        WITH rlp AS (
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
      SELECT
        rlp."loyaltyProjectId",
        rlp."place",
        rlp."earnedPoints",
        rlp."id",
        rlp."linkTitle",
        rlp."projectName",
        rlp."backgroundImage",
        rlp."previewImage",
        rlp."description",
        rlp."startAt",
        rlp."endAt",
        rlp."claimingStartAt",
        rlp."claimingEndAt",
        rlp."socialDescription",
        rlp."title",
        rlp."sortOrder",
        rlp."featured",
        rlp."preview_img",
        rlp."visible",
        rlp."projectType",
        rlp."threshold",
        rlp."eligibleUsersCount",
        ldp."id" as "isWinner",
        MIN(loyalty_reward."startPlace") as "startPlace",
        MAX(loyalty_reward."endPlace") as "endPlace",
        CASE
            WHEN rlp."startAt" <= NOW() AND rlp."endAt" >= NOW() THEN 'participating'
            WHEN ldp."id" IS NOT NULL THEN 'win'
            WHEN rlp."endAt" < NOW() THEN 'expired'
        END AS status
      FROM rlp AS rlp
      LEFT JOIN lucky_draw_progress AS ldp
      ON rlp."loyaltyProjectId" = ldp."loyaltyProjectId" AND ldp."investorId" = $1
      JOIN loyalty_reward AS loyalty_reward
      ON rlp."loyaltyProjectId" = loyalty_reward."loyaltyProjectId"
      GROUP BY
        rlp."loyaltyProjectId",
        rlp."place",
        rlp."earnedPoints",
        rlp."id",
        rlp."linkTitle",
        rlp."projectName",
        rlp."backgroundImage",
        rlp."previewImage",
        rlp."description",
        rlp."startAt",
        rlp."endAt",
        rlp."claimingStartAt",
        rlp."claimingEndAt",
        rlp."socialDescription",
        rlp."title",
        rlp."sortOrder",
        rlp."featured",
        rlp."preview_img",
        rlp."visible",
        rlp."projectType",
        rlp."threshold",
        rlp."eligibleUsersCount",
        ldp."id"
    ), reward_data AS (
        select * from result
    ) SELECT
        result."loyaltyProjectId",
        result."place",
        result."earnedPoints",
        result."id",
        result."linkTitle",
        result."projectName",
        result."backgroundImage",
        result."previewImage",
        result."description",
        result."startAt",
        result."endAt",
        result."claimingStartAt",
        result."claimingEndAt",
        result."socialDescription",
        result."title",
        result."sortOrder",
        result."featured",
        result."preview_img",
        result."visible",
        result."projectType",
        result."threshold",
        result."eligibleUsersCount",
        result."isWinner",
        result."startPlace",
        result."endPlace",
        result."status",
        partner_project."name" as "projectName",
        partner_project."projectDescription",
        json_agg(
            json_build_object(
                'id', loyalty_reward."id",
                'amount', CASE
                            WHEN result."projectType" = 'scoreboard' THEN loyalty_reward."amount" * loyalty_reward."endPlace"
                            ELSE loyalty_reward."amount"
                  END,
                'isClaimable', loyalty_reward."isClaimable",
                'description', loyalty_reward."description",
                'startPlace', loyalty_reward."startPlace",
                'endPlace', loyalty_reward."endPlace",
                'loyaltyProjectId', loyalty_reward."loyaltyProjectId",
                'contractId', loyalty_reward."contractId",
                'verified', loyalty_reward."verified",
                'tokenIds', loyalty_reward."tokenIds",
                'investorId', loyalty_reward."investorId",
                'contract', (
                    SELECT
                        json_build_object(
                            'id', contract."id",
                            'name', contract."name",
                            'symbol', contract."symbol",
                            'logo', contract."logo",
                            'investorId', contract."investorId",
                            'type', contract."type",
                            'chainId', contract."chainId",
                            'address', contract."address",
                            'standard', contract."standard",
                            'isVerified', contract."isVerified",
                            'decimals', contract."decimals"
                        )
                    FROM contract
                    WHERE contract."id" = loyalty_reward."contractId"
                )
            )
        ) AS rewards
    FROM result
    LEFT JOIN loyalty_reward ON result."loyaltyProjectId" = loyalty_reward."loyaltyProjectId"
    LEFT JOIN contract ON loyalty_reward."contractId" = contract."id"
    LEFT JOIN loyalty_project_partner_projects_partner_project AS lpp ON result."loyaltyProjectId" = lpp."loyaltyProjectId"
    LEFT JOIN partner_project ON lpp."partnerProjectId" = partner_project."id"
    WHERE contract."type" IN (${contractType})
    AND result."status" IN (${status})
    AND (LOWER(result."title") LIKE '%${search}%')
    AND result."visible" = ${visible}
    GROUP BY
        partner_project."name",
        partner_project."projectDescription",
        result."loyaltyProjectId",
        result."place",
        result."earnedPoints",
        result."id",
        result."linkTitle",
        result."projectName",
        result."backgroundImage",
        result."previewImage",
        result."description",
        result."startAt",
        result."endAt",
        result."claimingStartAt",
        result."claimingEndAt",
        result."socialDescription",
        result."title",
        result."sortOrder",
        result."featured",
        result."preview_img",
        result."visible",
        result."projectType",
        result."threshold",
        result."eligibleUsersCount",
        result."isWinner",
        result."startPlace",
        result."endPlace",
        result."status";`;
};
