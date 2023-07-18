export const GET_LOYALTY_PROJECTS = `
    WITH "projectRewards" AS (
    	SELECT
    		lp."id" AS "loyaltyProjectId",
    		lp."projectType" AS "projectType",
    		(CASE
    			WHEN lp."projectType"=$7 THEN lp."body" -> 'scoreboardRewards' -> 'rewards'
				WHEN lp."projectType"=$8 THEN lp."body" -> 'luckyDrawRewards' -> 'rewards'
    		 	ELSE lp."body" -> 'guaranteedRewards' -> 'rewards'
    		 END) AS "rewards",
    		(CASE
    			WHEN lp."projectType"=$7 THEN (lp."body" -> 'scoreboardRewards' -> 'minTokenAmount')::int
				WHEN lp."projectType"=$8 THEN (lp."body" -> 'luckyDrawRewards' -> 'minTokenAmount')::int
    		 	ELSE (lp."body" -> 'guaranteedRewards' -> 'minTokenAmount')::int
    		 END) AS "minTokenAmount",
    		(lp."body" -> 'luckyDrawRewards' -> 'eligibleUsersCount')::int AS "eligibleUsersCount"
    	FROM "loyalty_project" AS lp
    ),
    "rewards" AS (
    	SELECT
    		"projectRewards"."loyaltyProjectId" AS "loyaltyProjectId",
    		jsonb_array_elements("projectRewards"."rewards") AS "reward"
    	FROM "projectRewards"
    ),
    "projectTokens" AS (
    	SELECT
    		"rewards"."loyaltyProjectId" AS "loyaltyProjectId",
    		("rewards"."reward" -> 'startPlace')::int AS "startPlace",
    		("rewards"."reward" -> 'endPlace')::int AS "endPlace",
    		"rewards"."reward" -> 'tokens' AS "tokens"
    	FROM "rewards"
    ),
    "tokens" AS (
    	SELECT
    		"projectTokens"."loyaltyProjectId" AS "loyaltyProjectId",
    		"projectTokens"."startPlace" AS "startPlace",
    		"projectTokens"."endPlace" AS "endPlace",
    		jsonb_array_elements("projectTokens"."tokens") AS "token"
    	FROM "projectTokens"
    ),
    "resultTokens" AS (
    	(SELECT 
    		"tokens"."loyaltyProjectId" AS "loyaltyProjectId",
    		("tokens"."token" -> 'token' ->> 'symbol')::varchar AS "symbol",
    		("tokens"."token" -> 'token' ->> 'logo')::varchar AS "logo",
    		(CASE
    			WHEN "projectRewards"."projectType"=$7 THEN SUM(("tokens"."token" -> 'amount')::int * ("tokens"."endPlace" - "tokens"."startPlace" + 1))
				WHEN "projectRewards"."projectType"=$8 THEN SUM(("tokens"."token" -> 'amount')::int * "projectRewards"."eligibleUsersCount")
    		 	ELSE SUM(("tokens"."token" -> 'amount')::int)
    		 END) AS "amount"
    	FROM "tokens"
    		LEFT JOIN "projectRewards" ON "projectRewards"."loyaltyProjectId" = "tokens"."loyaltyProjectId"
    	GROUP BY "tokens"."loyaltyProjectId", "symbol", "logo", "projectRewards"."projectType")
    	UNION ALL
    	(SELECT 
    		"projectRewards"."loyaltyProjectId" AS "loyaltyProjectId",
    		'AQ' AS "symbol",
    		NULL AS "logo",
    	 	(CASE
    			WHEN "projectRewards"."projectType"=$7 THEN "projectRewards"."minTokenAmount"
				WHEN "projectRewards"."projectType"=$8 THEN "projectRewards"."minTokenAmount" * "projectRewards"."eligibleUsersCount"
    		 	ELSE "projectRewards"."minTokenAmount"
    		 END) AS "amount"
    	FROM "projectRewards" 
    	WHERE "projectRewards"."minTokenAmount">0)
    ),
    "resultRewards" AS (
    	SELECT
    		"resultTokens"."loyaltyProjectId" AS "loyaltyProjectId",
    		jsonb_agg(
    			jsonb_build_object(
    				'symbol', "resultTokens"."symbol",
    				'logo', "resultTokens"."logo",
    				'amount', "resultTokens"."amount"
    			)
    		) AS "rewards"
    	FROM "resultTokens"
    	WHERE "resultTokens"."amount">0
    	GROUP BY "resultTokens"."loyaltyProjectId"
    ),
    "resultLoyaltyProject" AS (
    	SELECT 
    		lp."id" AS "id", 
    		jsonb_agg(
    			json_build_object(
    				'logo', pp."logo",
    				'verificationIcon', pp."verificationIcon",
    				'name', pp."name",
    				'linkTitle', pp."linkTitle"
    			)
    		) AS "partnerProjects",
    		(
    		 CASE
    	    	WHEN lp."startAt" IS NULL OR lp."startAt" > NOW() THEN $1
    		    WHEN lp."endAt" <= NOW() THEN $2
				WHEN $5::integer IS NULL THEN $4
    		    WHEN EXISTS (
    			      SELECT 1
    	    		  FROM "task_progress"
    			      WHERE "task_progress"."loyaltyProjectId" = lp."id"
    	    		    AND "task_progress"."investorId" = $5
    			    ) THEN $3
    	    	ELSE $4
    		  END
    		) AS "status",
    		lp."startAt" AS "startAt",
    		lp."endAt" AS "endAt",
    		COALESCE(lp."title", lp."projectName") AS "title",
    		(
    			CASE
    				WHEN (lp."projectType"=$7) THEN 
    					jsonb_build_object(
    						'whitelisting', lp."body"->'scoreboardRewards'->'rewards'@>'[{"whitelisting": true}]',
    						'tokens', COALESCE(rr."rewards", '[]'::jsonb)
    						)
					WHEN (lp."projectType"=$8) THEN
						jsonb_build_object(
    						'whitelisting', lp."body"->'luckyDrawRewards'->'rewards'@>'[{"whitelisting": true}]',
    						'tokens', COALESCE(rr."rewards", '[]'::jsonb)
    					)
    				ELSE 
    					jsonb_build_object(
    						'whitelisting', lp."body"->'guaranteedRewards'->'rewards'@>'[{"whitelisting": true}]',
    						'tokens', COALESCE(rr."rewards", '[]'::jsonb)
    					)
    			END
    		) AS "rewards",
    		lp."linkTitle" AS "linkTitle",
    		lp."projectType" AS "projectType",
    		lp."shortDescription" AS "shortDescription",
    		lp."preview_img" AS "preview_img",
    		lp."sortOrder" AS "sortOrder",
            lp."visible" AS "visible",
            lp."featured" AS "featured",
            lp."body" AS "body"
    	FROM "loyalty_project" AS lp
    		INNER JOIN "loyalty_project_partner_projects_partner_project" AS lppp ON lp."id"=lppp."loyaltyProjectId"
    		LEFT JOIN "partner_project" AS pp ON lppp."partnerProjectId"=pp."id"
    		LEFT JOIN "resultRewards" AS rr ON rr."loyaltyProjectId"=lp."id"
    	GROUP BY lp."id", rr."rewards"
    )
    SELECT
    	rlp."id",
    	rlp."partnerProjects",
    	rlp."status",
    	rlp."startAt",
    	rlp."endAt",
    	rlp."title",
    	rlp."rewards",
    	rlp."linkTitle",
    	rlp."projectType",
    	rlp."shortDescription",
    	rlp."preview_img"
    FROM "resultLoyaltyProject" AS rlp
`;

export const GET_LOYALTY_PROJECTS_COUNT = `
	WITH "resultLoyaltyProject" AS (
		SELECT 
			lp."id" AS "id", 
			jsonb_agg(
				json_build_object(
					'logo', pp."logo",
					'verificationIcon', pp."verificationIcon",
					'name', pp."name",
					'linkTitle', pp."linkTitle"
				)
			) AS "partnerProjects",
			(
    		 CASE
    	    	WHEN lp."startAt" IS NULL OR lp."startAt" > NOW() THEN $1
    		    WHEN lp."endAt" <= NOW() THEN $2
    		    WHEN EXISTS (
    			      SELECT 1
    	    		  FROM "task_progress"
    			      WHERE "task_progress"."loyaltyProjectId" = lp."id"
    	    		    AND "task_progress"."investorId" = $5
    			    ) THEN $3
    	    	ELSE $4
    		  END
    		) AS "status",
			lp."startAt" AS "startAt",
			lp."endAt" AS "endAt",
			COALESCE(lp."title", lp."projectName") AS "title",
			lp."linkTitle" AS "linkTitle",
			lp."projectType" AS "projectType",
			lp."shortDescription" AS "shortDescription",
			lp."preview_img" AS "preview_img",
			lp."sortOrder" AS "sortOrder",
			lp."visible" AS "visible",
	        lp."featured" AS "featured",
		    lp."body" AS "body"
		FROM "loyalty_project" AS lp
			INNER JOIN "loyalty_project_partner_projects_partner_project" AS lppp ON lp."id"=lppp."loyaltyProjectId"
			LEFT JOIN "partner_project" AS pp ON lppp."partnerProjectId"=pp."id"
		GROUP BY lp."id"
	)
	SELECT
		COUNT(*) AS "total"
	FROM "resultLoyaltyProject" AS rlp
`;

export const FILTER_BY_SEARCH_TITLE = `
    (LOWER(rlp."title") LIKE '%' || LOWER($6) || '%')
`;

export const FILTER_BY_VISIBLE = `
    (rlp."visible"=TRUE)
`;

export const FILTER_BY_FEATURED = `
    (rlp."featured"=TRUE)
`;

export const filterByPartnerQuery = (partner: string) => `
    (rlp."partnerProjects"@>'[{"linkTitle": "${partner}"}]')
`;

export const filterByTrendingQuery = (trendingIds: number[]) => `
    (rlp."id" IN (${trendingIds}))
`;

export const filterByNewest = (minDate: string) => `
    (rlp."startAt" > '${minDate}')
`;

export const FILTER_BY_WHITELiST = `
    (
        CASE
            WHEN (rlp."projectType"=$7) THEN
                rlp."body"->'scoreboardRewards'->'rewards'@>'[{"whitelisting": true}]'
			WHEN (rlp."projectType"=$8) THEN
				rlp."body"->'luckyDrawRewards'->'rewards'@>'[{"whitelisting": true}]'
            ELSE
                rlp."body"->'guaranteedRewards'->'rewards'@>'[{"whitelisting": true}]'
        END
    )
`;

export const FILTER_BY_NFT = `
    (
        CASE
            WHEN (rlp."projectType"=$7) THEN
                (LOWER(rlp."body"->'scoreboardRewards'->>'rewards') LIKE '%nft%')
			WHEN (rlp."projectType"=$8) THEN
                (LOWER(rlp."body"->'luckyDrawRewards'->>'rewards') LIKE '%nft%')
            ELSE
                (LOWER(rlp."body"->'guaranteedRewards'->>'rewards') LIKE '%nft%')
        END
    )
`;

export const FILTER_BY_TOKEN = `
    (
        CASE
            WHEN (rlp."projectType"=$7) THEN
                (
                    rlp."body"->'scoreboardRewards'->>'rewards' LIKE '%tokens%'
                    AND LOWER(rlp."body"->'scoreboardRewards'->>'rewards') NOT LIKE '%nft%'
                    AND LOWER(rlp.body->'scoreboardRewards'->>'rewards') NOT LIKE '%aq%'
                )
			WHEN (rlp."projectType"=$8) THEN
                (
                    rlp."body"->'luckyDrawRewards'->>'rewards' LIKE '%tokens%'
                    AND LOWER(rlp."body"->'luckyDrawRewards'->>'rewards') NOT LIKE '%nft%'
                    AND LOWER(rlp.body->'luckyDrawRewards'->>'rewards') NOT LIKE '%aq%'
                )
            ELSE
                (
                    rlp."body"->'guaranteedRewards'->>'rewards' LIKE '%tokens%'
                    AND LOWER(rlp."body"->'guaranteedRewards'->>'rewards') NOT LIKE '%nft%'
                    AND LOWER(rlp.body->'guaranteedRewards'->>'rewards') NOT LIKE '%aq%'
                )
        END
    )
`;

export const FILTER_BY_ACTIVE = `
    (rlp."status"= $4)
`;

export const FILTER_BY_EXPIRED = `
    (rlp."status"= $2)
`;

export const FILTER_BY_PARTICIPATING = `
    (rlp."status"= $3)
`;

export const FILTER_BY_SOON = `
    (rlp."status"= $1)
`;

export const SORT_BY_CUSTOM_SORT_ORDER = `
    ORDER BY (
      CASE
        WHEN (rlp."sortOrder" IS NOT NULL) THEN 10000000000 + rlp."sortOrder"
        WHEN (rlp."status"= $4 OR "rlp"."status"= $3) THEN 20000000000 + (CASE WHEN (rlp."endAt" IS NULL) THEN 0 ELSE (SELECT EXTRACT(EPOCH FROM rlp."endAt")) END) - (SELECT EXTRACT(EPOCH FROM NOW()))
        WHEN (rlp."status"= $1 AND rlp."startAt" IS NOT NULL) THEN 30000000000 + (SELECT EXTRACT(EPOCH FROM rlp."startAt"))
        WHEN (rlp."status"= $1 AND rlp."startAt" IS NULL) THEN 40000000000 + rlp."id"
        WHEN (rlp."status"= $2) THEN 50000000000 - (SELECT EXTRACT(EPOCH FROM rlp."endAt"))
        ELSE 50000000000
      END
    )
`;

export const PAGINATE = `
    LIMIT $9 OFFSET $10
`;
