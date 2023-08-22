/* tslint:disable */
/* eslint-disable */
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { Controller, ValidationService, FieldErrors, ValidateError, TsoaRoute, HttpStatusCodeLiteral, TsoaResponse, fetchMiddlewares } from '@tsoa/runtime';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { CpadController } from './controllers/contract';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { healthcheckController } from './controllers/healthcheck';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoginController } from './controllers/login';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { AdvertisementsController } from './controllers/admin/advertisement';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { DecimalsController } from './controllers/admin/decimals';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { EmailController } from './controllers/admin/email';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { EventsController } from './controllers/admin/event';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { HeroSectionController } from './controllers/admin/heroSection';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { ImageController } from './controllers/admin/image';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { InvestorLevelRuleController } from './controllers/admin/investorLevelsRule';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { NetworkController } from './controllers/admin/network';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { PartnerController } from './controllers/admin/partners';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { ProjectController } from './controllers/admin/project';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { IsRegisteredByLoginMethod } from './controllers/admin/retentionTelegramBot';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { SaleController } from './controllers/admin/sale';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { ShortLinkController } from './controllers/admin/shortLink';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { SocialTaskController } from './controllers/admin/socialTask';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { TokenController } from './controllers/admin/token';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { TwitterController } from './controllers/admin/twitter';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoyaltyEventsController } from './controllers/admin/loyalty/loyaltyEvent';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoyaltyProjectController } from './controllers/admin/loyalty/loyaltyProject';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoyaltyProjectProgressesController } from './controllers/admin/loyalty/loyaltyProjectProgress';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoyaltyRewardController } from './controllers/admin/loyalty/loyaltyReward';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoyaltySuggestionController } from './controllers/admin/loyalty/loyaltySuggestion';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LoyaltyTaskController } from './controllers/admin/loyalty/loyaltyTask';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { PartnerProjectController } from './controllers/admin/loyalty/partnersProject';
import { expressAuthentication } from './services/authentication';
// @ts-ignore - no great way to install types from subpackage
const promiseAny = require('promise.any');
import type { RequestHandler } from 'express';
import * as express from 'express';

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

const models: TsoaRoute.Models = {
    "SetupContractDto": {
        "dataType": "refObject",
        "properties": {
            "tokenTypeForSale": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["ERC20"]},{"dataType":"enum","enums":["ERC721"]}],"required":true},
            "network": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "MintContractDto": {
        "dataType": "refObject",
        "properties": {
            "tokenAddress": {"dataType":"string","required":true},
            "projectAddress": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoginDto": {
        "dataType": "refObject",
        "properties": {
            "login": {"dataType":"string","required":true},
            "password": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Advertisement": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "title": {"dataType":"string","required":true},
            "icon": {"dataType":"boolean"},
            "tooltip": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "items": {"dataType":"array","array":{"dataType":"nestedObjectLiteral","nestedProperties":{"highlighted":{"dataType":"boolean"},"url":{"dataType":"string"},"text":{"dataType":"string","required":true}}},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateAdvertisementDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "icon": {"dataType":"boolean"},
            "tooltip": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "items": {"dataType":"array","array":{"dataType":"nestedObjectLiteral","nestedProperties":{"highlighted":{"dataType":"boolean"},"url":{"dataType":"string"},"text":{"dataType":"string","required":true}}}},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateAdvertisementDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "icon": {"dataType":"boolean"},
            "tooltip": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "items": {"dataType":"array","array":{"dataType":"nestedObjectLiteral","nestedProperties":{"highlighted":{"dataType":"boolean"},"url":{"dataType":"string"},"text":{"dataType":"string","required":true}}}},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "GenerateDataDto": {
        "dataType": "refObject",
        "properties": {
            "tokenDecimals": {"dataType":"double","required":true},
            "minTokenPart": {"dataType":"double","required":true},
            "stableDecimals": {"dataType":"double","required":true},
            "tokenPrice": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Event": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "shortDescription": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "description": {"dataType":"string","required":true},
            "link": {"dataType":"string","required":true},
            "isBanner": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateEventDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "description": {"dataType":"string","required":true},
            "link": {"dataType":"string","required":true},
            "isBanner": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateEventDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "link": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "isBanner": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Media": {
        "dataType": "refObject",
        "properties": {
            "discord": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "telegram": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "instagram": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "twitter": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "whitepaper": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "projectSite": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "facebook": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "reddit": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "youtube": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "medium": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "github": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "linkedin": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "VestingItem": {
        "dataType": "refObject",
        "properties": {
            "percentage": {"dataType":"double","required":true},
            "claimDate": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Sale": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "tokenHolder": {"dataType":"string","required":true},
            "totalSupply": {"dataType":"double","required":true},
            "headImage": {"dataType":"string","required":true},
            "hardCap": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "vesting": {"dataType":"array","array":{"dataType":"refObject","ref":"VestingItem"},"required":true},
            "minAllocation": {"dataType":"double","required":true},
            "maxAllocation": {"dataType":"double","required":true},
            "pricePerToken": {"dataType":"double","required":true},
            "gasLimit": {"dataType":"double","required":true},
            "gasPrice": {"dataType":"double","required":true},
            "hideAllocation": {"dataType":"boolean","required":true},
            "hideProgress": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
            "deletedAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "deploys": {"dataType":"array","array":{"dataType":"refObject","ref":"DeployHistory"},"required":true},
            "handled": {"dataType":"boolean","required":true},
            "generatedTokenDecimals": {"dataType":"double","required":true},
            "generatedStableDecimals": {"dataType":"double","required":true},
            "exchangeRate": {"dataType":"double","required":true},
            "minTokenPart": {"dataType":"double","required":true},
            "fulfilledAllocation": {"dataType":"double","required":true},
            "project": {"ref":"Project","required":true},
            "projectId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DeployHistory": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "transactionHash": {"dataType":"string","required":true},
            "status": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "sale": {"ref":"Sale"},
            "saleId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Project": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "linkTitle": {"dataType":"string","required":true},
            "shortDescription": {"dataType":"string","required":true},
            "projectName": {"dataType":"string","required":true},
            "network": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}],"required":true},
            "tokenSymbol": {"dataType":"string","required":true},
            "projectType": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["IDO"]},{"dataType":"enum","enums":["INO"]}],"required":true},
            "projectAddress": {"dataType":"string","required":true},
            "tokenAddress": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "backgroundImage": {"dataType":"string","required":true},
            "avatar": {"dataType":"string","required":true},
            "previewImage": {"dataType":"string","required":true},
            "subscribeStartAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "subscribeEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "media": {"dataType":"union","subSchemas":[{"ref":"Media"},{"dataType":"array","array":{"dataType":"refObject","ref":"Media"}}],"required":true},
            "description": {"dataType":"string","required":true},
            "projectCurrency": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "projectCurrencyAddress": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "projectCurrencyIcon": {"dataType":"string","required":true},
            "projectStartAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "projectEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "participateButton": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "tokenDecimals": {"dataType":"double","required":true},
            "projectCurrencyDecimals": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
            "deletedAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "showStickyMenu": {"dataType":"boolean","required":true},
            "whitelistProjectInfo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "whitelistBasicInfo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "sales": {"dataType":"array","array":{"dataType":"refObject","ref":"Sale"},"required":true},
            "socialTasks": {"dataType":"array","array":{"dataType":"refObject","ref":"SocialTask"}},
            "candidate": {"dataType":"array","array":{"dataType":"refObject","ref":"Candidate"}},
            "heroSection": {"ref":"HeroSection","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SocialMedia": {
        "dataType": "refEnum",
        "enums": ["facebook","twitter","instagram","telegram","discord","reddit","youtube","medium"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SocialTask": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "socialMedia": {"ref":"SocialMedia","required":true},
            "taskTitle": {"dataType":"string","required":true},
            "taskDescription": {"dataType":"string","required":true},
            "actionTitle": {"dataType":"string","required":true},
            "actionLink": {"dataType":"string","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "project": {"ref":"Project","required":true},
            "projectId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "GameSession": {
        "dataType": "refObject",
        "properties": {
            "sessionId": {"dataType":"double","required":true},
            "creationTime": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Candidate": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "fullName": {"dataType":"string","required":true},
            "email": {"dataType":"string","required":true},
            "twitter": {"dataType":"string","required":true},
            "telegram": {"dataType":"string","required":true},
            "isWhitelisted": {"dataType":"boolean","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
            "project": {"ref":"Project","required":true},
            "projectId": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Investor": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "analytics_id": {"dataType":"string","required":true},
            "username": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "gamesSessions": {"dataType":"array","array":{"dataType":"refObject","ref":"GameSession"},"required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
            "candidate": {"dataType":"array","array":{"dataType":"refObject","ref":"Candidate"}},
            "participation": {"dataType":"array","array":{"dataType":"refObject","ref":"Participation"}},
            "twitterTokens": {"ref":"TwitterToken","required":true},
            "twitterUser": {"ref":"TwitterUser","required":true},
            "discordUser": {"ref":"DiscordUser","required":true},
            "discordTokens": {"ref":"DiscordToken","required":true},
            "telegramUser": {"ref":"TelegramUser","required":true},
            "tokensStorage": {"ref":"TokensStorage","required":true},
            "googleUser": {"ref":"GoogleUser","required":true},
            "emailUser": {"ref":"EmailUser","required":true},
            "phoneUser": {"ref":"PhoneUser","required":true},
            "walletUser": {"dataType":"union","subSchemas":[{"ref":"WalletUser"},{"dataType":"enum","enums":[null]}],"required":true},
            "twoFactorAuth": {"ref":"TwoFactorAuth","required":true},
            "twoFactorCodeSendHistory": {"dataType":"array","array":{"dataType":"refObject","ref":"TwoFactorCodeSendHistory"},"required":true},
            "partnerProjects": {"dataType":"array","array":{"dataType":"refObject","ref":"PartnerProject"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Participation": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "boughtAllocation": {"dataType":"double","required":true},
            "claimedAllocation": {"dataType":"double","required":true},
            "sale": {"ref":"Sale","required":true},
            "saleId": {"dataType":"double","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TwitterToken": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "twitterId": {"dataType":"string","required":true},
            "twitterUsername": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "oauthAccessToken": {"dataType":"string","required":true},
            "oauthAccessTokenSecret": {"dataType":"string","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TwitterUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "twitterId": {"dataType":"string","required":true},
            "twitterUsername": {"dataType":"string","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DiscordUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "discordId": {"dataType":"string","required":true},
            "discordUsername": {"dataType":"string","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DiscordToken": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "discordId": {"dataType":"string","required":true},
            "discordUsername": {"dataType":"string","required":true},
            "accessToken": {"dataType":"string","required":true},
            "refreshToken": {"dataType":"string","required":true},
            "expiredIn": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TelegramUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "telegramId": {"dataType":"string","required":true},
            "telegramUsername": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TokensStorageHistoryTypes": {
        "dataType": "refEnum",
        "enums": ["loyaltyProject","referral","game_bet","game_win","game_cancel"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TokensStorage": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "amount": {"dataType":"double","required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
            "tokensStorageHistory": {"dataType":"array","array":{"dataType":"refObject","ref":"TokensStorageHistory"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "QuestType": {
        "dataType": "refEnum",
        "enums": ["scoreboard","luckyDraw","guaranteed"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType": {
        "dataType": "refEnum",
        "enums": ["visitLink","medium","referralLink","quiz","suggestion","email","followTwitter","mentionTwitter","tweetTwitter","reTweetTwitter","reTweetQuoteTwitter","likeTweetTwitter","commentTweetTwitter","checkSpaceTwitter","joinDiscord","roleDiscord","partner","joinTelegram","signUp","watchVideo","completedOnboarding","token","nft","blockchainUser","valueHolder","nativeHolder","daily","customWebhook","dexLiquidityProvider","imageUpload","invite","allBridge"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "VisitLinkLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "link": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "QuizLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "answers": {"dataType":"array","array":{"dataType":"string"},"required":true},
            "languages": {"dataType":"array","array":{"dataType":"string"},"required":true},
            "maxAnswers": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReferralLinkLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "redirectLink": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "FollowTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "username": {"dataType":"string","required":true},
            "userId": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "AdditionalProgram": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"individualDuration":{"dataType":"double"},"pointsPerReTweet":{"dataType":"double"},"pointsPerLike":{"dataType":"double"}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "MentionTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "mentionUserId": {"dataType":"string","required":true},
            "mentionUserName": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TweetTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "tweetText": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReTweetTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ReTweetQuoteTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LikeTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CheckSpaceTwitterLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "redirectLink": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SuggestionLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "EmailLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "JoinDiscordLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "inviteLink": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "RoleDiscordLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "serverId": {"dataType":"string","required":true},
            "roleId": {"dataType":"string","required":true},
            "roleName": {"dataType":"string","required":true},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PartnerTask": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"tasksCount":{"dataType":"double","required":true},"projectLink":{"dataType":"string"},"projectId":{"dataType":"double","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PartnerLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "partnerTask": {"ref":"PartnerTask","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "JoinTelegramLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "chatId": {"dataType":"string","required":true},
            "inviteLink": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SignUpLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "isOnboardingTask": {"dataType":"boolean","required":true},
            "onboardingTitle": {"dataType":"string","required":true},
            "onboardingDescription": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "WatchVideoLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"enum","enums":[null]},
            "isOnboardingTask": {"dataType":"boolean","required":true},
            "videoId": {"dataType":"string","required":true},
            "onboardingTitle": {"dataType":"string","required":true},
            "onboardingDescription": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CompleteOnboardingLoyaltyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "isOnboardingTask": {"dataType":"boolean","required":true},
            "buttonText": {"dataType":"string","required":true},
            "linkTitle": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Networks": {
        "dataType": "refEnum",
        "enums": ["0x1","0x89","0x38","0xa86a","0xa4b1","0xa","0x141","0x42"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DEXTaskBody": {
        "dataType": "refObject",
        "properties": {
            "contractAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "chainId": {"ref":"Networks","required":true},
            "methodAbi": {"dataType":"array","array":{"dataType":"any"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ITokenBaseTaskBody": {
        "dataType": "refObject",
        "properties": {
            "chainId": {"ref":"Networks","required":true},
            "description": {"dataType":"string","required":true},
            "address": {"dataType":"string","required":true},
            "minTokenAmount": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TokenTaskBody": {
        "dataType": "refAlias",
        "type": {"ref":"ITokenBaseTaskBody","validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "NFTTypes": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["ERC721"]},{"dataType":"enum","enums":["ERC1155"]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "NFTTaskBody": {
        "dataType": "refObject",
        "properties": {
            "chainId": {"ref":"Networks","required":true},
            "description": {"dataType":"string","required":true},
            "address": {"dataType":"string","required":true},
            "minTokenAmount": {"dataType":"double","required":true},
            "standard": {"ref":"NFTTypes","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "BlockchainUserTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "minTransactions": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ValueHolderTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "minUSDValue": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "NativeHolderTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "minValue": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DailyTask": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "title": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "regex": {"dataType":"string","required":true},
            "startAt": {"dataType":"datetime","required":true},
            "endAt": {"dataType":"datetime","required":true},
            "points": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DailyTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "subTasks": {"dataType":"array","array":{"dataType":"refObject","ref":"DailyTask"},"required":true},
            "total": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "webhookDetails": {
        "dataType": "refAlias",
        "type": {"dataType":"nestedObjectLiteral","nestedProperties":{"uniqueOnly":{"dataType":"boolean"},"failureResponseOptions":{"dataType":"array","array":{"dataType":"nestedObjectLiteral","nestedProperties":{"value":{"dataType":"any","required":true},"key":{"dataType":"string","required":true}}},"required":true},"successfulResponseOptions":{"dataType":"array","array":{"dataType":"nestedObjectLiteral","nestedProperties":{"value":{"dataType":"any","required":true},"key":{"dataType":"string","required":true}}},"required":true},"body":{"dataType":"any","required":true},"headers":{"dataType":"any","required":true},"userInput":{"dataType":"nestedObjectLiteral","nestedProperties":{"isBodyPart":{"dataType":"boolean","required":true},"isPathPart":{"dataType":"boolean","required":true},"inputOptions":{"dataType":"array","array":{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["text"]},{"dataType":"enum","enums":["email"]},{"dataType":"enum","enums":["phone"]}]},"required":true},"keyOptions":{"dataType":"nestedObjectLiteral","nestedProperties":{"phone":{"dataType":"string","required":true},"email":{"dataType":"string","required":true},"text":{"dataType":"string","required":true}},"required":true}},"required":true},"path":{"dataType":"string","required":true},"method":{"dataType":"string","required":true}},"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CustomWebhookTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "webhookDetails": {"ref":"webhookDetails","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ImageUploadTaskBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "BridgeTaskBody": {
        "dataType": "refObject",
        "properties": {
            "bridgeAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "chainId": {"ref":"Networks","required":true},
            "methodAbi": {"dataType":"array","array":{"dataType":"any"},"required":true},
            "tokenAddress": {"dataType":"string","required":true},
            "threshold": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "InviteTaskBody": {
        "dataType": "refObject",
        "properties": {
            "inviteCode": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "inviteCount": {"dataType":"double","required":true},
            "scorePercentage": {"dataType":"double","required":true},
            "invitedInvestorIds": {"dataType":"array","array":{"dataType":"double"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskBody": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"ref":"VisitLinkLoyaltyTaskBody"},{"ref":"QuizLoyaltyTaskBody"},{"ref":"ReferralLinkLoyaltyTaskBody"},{"ref":"FollowTwitterLoyaltyTaskBody"},{"ref":"MentionTwitterLoyaltyTaskBody"},{"ref":"TweetTwitterLoyaltyTaskBody"},{"ref":"ReTweetTwitterLoyaltyTaskBody"},{"ref":"ReTweetQuoteTwitterLoyaltyTaskBody"},{"ref":"LikeTwitterLoyaltyTaskBody"},{"ref":"CheckSpaceTwitterLoyaltyTaskBody"},{"ref":"SuggestionLoyaltyTaskBody"},{"ref":"EmailLoyaltyTaskBody"},{"ref":"JoinDiscordLoyaltyTaskBody"},{"ref":"RoleDiscordLoyaltyTaskBody"},{"ref":"PartnerLoyaltyTaskBody"},{"ref":"JoinTelegramLoyaltyTaskBody"},{"ref":"SignUpLoyaltyTaskBody"},{"ref":"WatchVideoLoyaltyTaskBody"},{"ref":"CompleteOnboardingLoyaltyTaskBody"},{"ref":"DEXTaskBody"},{"ref":"TokenTaskBody"},{"ref":"NFTTaskBody"},{"ref":"BlockchainUserTaskBody"},{"ref":"ValueHolderTaskBody"},{"ref":"NativeHolderTaskBody"},{"ref":"DailyTaskBody"},{"ref":"CustomWebhookTaskBody"},{"ref":"ImageUploadTaskBody"},{"ref":"BridgeTaskBody"},{"ref":"InviteTaskBody"}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyProject": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "linkTitle": {"dataType":"string","required":true},
            "title": {"dataType":"string","required":true},
            "projectName": {"dataType":"string","required":true},
            "backgroundImage": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "previewImage": {"dataType":"string"},
            "description": {"dataType":"string","required":true},
            "socialDescription": {"dataType":"string","required":true},
            "sortOrder": {"dataType":"double","required":true},
            "startAt": {"dataType":"datetime","required":true},
            "endAt": {"dataType":"datetime","required":true},
            "claimingStartAt": {"dataType":"datetime","required":true},
            "claimingEndAt": {"dataType":"datetime","required":true},
            "completed": {"dataType":"boolean"},
            "featured": {"dataType":"boolean","required":true},
            "preview_img": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "visible": {"dataType":"boolean","required":true},
            "threshold": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "eligibleUsersCount": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "projectType": {"ref":"QuestType","required":true},
            "loyaltyTasks": {"dataType":"array","array":{"dataType":"refObject","ref":"LoyaltyTask"}},
            "tokensStorageHistories": {"dataType":"array","array":{"dataType":"refObject","ref":"TokensStorageHistory"},"required":true},
            "trendingLoyaltyProjects": {"dataType":"array","array":{"dataType":"refObject","ref":"TrendingLoyaltyProjects"},"required":true},
            "partnerProjects": {"dataType":"array","array":{"dataType":"refObject","ref":"PartnerProject"},"required":true},
            "luckyDrawProgress": {"dataType":"array","array":{"dataType":"refObject","ref":"LuckyDrawProgress"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DailyStatus": {
        "dataType": "refEnum",
        "enums": ["onReview","confirmed","rejected","expired","active"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "DailyTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "answer": {"dataType":"string","required":true},
            "day": {"dataType":"double","required":true},
            "status": {"ref":"DailyStatus","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "QuizTypesStatus": {
        "dataType": "refEnum",
        "enums": ["completed","invalid"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "QuizProgressBody": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "answer": {"dataType":"string","required":true},
            "completedAt": {"dataType":"datetime","required":true},
            "status": {"ref":"QuizTypesStatus","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ImageUploadTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "imgSrc": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SuggestionStatus": {
        "dataType": "refEnum",
        "enums": ["onReview","confirmed","rejected"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "SuggestionTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "description": {"dataType":"string","required":true},
            "status": {"dataType":"union","subSchemas":[{"ref":"SuggestionStatus"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "EmailTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "email": {"dataType":"string","required":true},
            "status": {"dataType":"union","subSchemas":[{"ref":"SuggestionStatus"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TwitterTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "tweetId": {"dataType":"string","required":true},
            "unlimitedEarnedPoints": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "unlimitedLikesCount": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "unlimitedReTweetsCount": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "unlimitedEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "OnChainTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "wallet": {"dataType":"string","required":true},
            "amount": {"dataType":"double","required":true},
            "transaction": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "InviteTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "inviteCode": {"dataType":"string","required":true},
            "invitedInvestorIds": {"dataType":"array","array":{"dataType":"double"},"required":true},
            "scorePercentage": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CustomWebhookTaskProgressBody": {
        "dataType": "refObject",
        "properties": {
            "successfulResponse": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TaskProgressBody": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"array","array":{"dataType":"refObject","ref":"DailyTaskProgressBody"}},{"dataType":"array","array":{"dataType":"refObject","ref":"QuizProgressBody"}},{"ref":"ImageUploadTaskProgressBody"},{"ref":"SuggestionTaskProgressBody"},{"ref":"EmailTaskProgressBody"},{"ref":"TwitterTaskProgressBody"},{"ref":"OnChainTaskProgressBody"},{"ref":"InviteTaskProgressBody"},{"ref":"CustomWebhookTaskProgressBody"}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTask": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "localizationId": {"dataType":"string","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "type": {"ref":"LoyaltyTaskType","required":true},
            "body": {"ref":"LoyaltyTaskBody","required":true},
            "sortOrder": {"dataType":"double","required":true},
            "required": {"dataType":"boolean","required":true},
            "loyaltyProject": {"ref":"LoyaltyProject","required":true},
            "loyaltyProjectId": {"dataType":"double","required":true},
            "taskProgress": {"dataType":"array","array":{"dataType":"refObject","ref":"TaskProgress"}},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TaskProgress": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "earnedPoints": {"dataType":"double","required":true},
            "loyaltyProject": {"ref":"LoyaltyProject","required":true},
            "loyaltyProjectId": {"dataType":"double","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
            "updatedDate": {"dataType":"datetime","required":true},
            "createdDate": {"dataType":"datetime","required":true},
            "json": {"ref":"TaskProgressBody","required":true},
            "completedAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}],"required":true},
            "loyaltyTask": {"ref":"LoyaltyTask","required":true},
            "loyaltyTaskId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TokensStorageHistory": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "amount": {"dataType":"double","required":true},
            "transactionId": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "type": {"ref":"TokensStorageHistoryTypes","required":true},
            "tokenSotrage": {"ref":"TokensStorage"},
            "tokenSotrageId": {"dataType":"double"},
            "loyaltyProject": {"ref":"LoyaltyProject"},
            "loyaltyProjectId": {"dataType":"double"},
            "createdAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TrendingLoyaltyProjects": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "loyaltyProject": {"ref":"LoyaltyProject","required":true},
            "loyaltyProjectId": {"dataType":"double","required":true},
            "updatedDate": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PartnerProject": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "linkTitle": {"dataType":"string","required":true},
            "name": {"dataType":"string","required":true},
            "logo": {"dataType":"string","required":true},
            "verificationIcon": {"dataType":"boolean","required":true},
            "localizationId": {"dataType":"string"},
            "shortDescription": {"dataType":"string","required":true},
            "projectDescription": {"dataType":"string","required":true},
            "socialDescription": {"dataType":"string","required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
            "loyaltyProjects": {"dataType":"array","array":{"dataType":"refObject","ref":"LoyaltyProject"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LuckyDrawProgress": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "loyaltyProject": {"ref":"LoyaltyProject","required":true},
            "loyaltyProjectId": {"dataType":"double","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
            "updatedDate": {"dataType":"datetime","required":true},
            "createdDate": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "GoogleUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "googleId": {"dataType":"string","required":true},
            "googleUsername": {"dataType":"string","required":true},
            "email": {"dataType":"string","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "EmailUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "email": {"dataType":"string","required":true},
            "password": {"dataType":"string","required":true},
            "confirmed": {"dataType":"boolean","required":true},
            "isResetPasswordVerified": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "PhoneUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "phone": {"dataType":"string","required":true},
            "password": {"dataType":"string","required":true},
            "confirmed": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "WalletUser": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "address": {"dataType":"string","required":true},
            "isAuth": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TwoFactorAuth": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "confirmed": {"dataType":"boolean","required":true},
            "phoneNumber": {"dataType":"string","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TwoFactorCodeSendHistory": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "HeroSection": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "image": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "status": {"dataType":"boolean","required":true},
            "priorityNumber": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
            "project": {"ref":"Project"},
            "projectId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateHeroSectionDto": {
        "dataType": "refObject",
        "properties": {
            "image": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "priorityNumber": {"dataType":"double","required":true},
            "projectId": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateHeroSectionDto": {
        "dataType": "refObject",
        "properties": {
            "image": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "priorityNumber": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "status": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "projectId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "InvestorLevelsRule": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "number": {"dataType":"double","required":true},
            "tokensFrom": {"dataType":"double","required":true},
            "name": {"dataType":"string","required":true},
            "avatar": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "InvestorLevelsRuleDto": {
        "dataType": "refObject",
        "properties": {
            "number": {"dataType":"double","required":true},
            "tokensFrom": {"dataType":"double","required":true},
            "name": {"dataType":"string","required":true},
            "avatar": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateOrReplaceInvestorLevelsRuleDto": {
        "dataType": "refObject",
        "properties": {
            "rules": {"dataType":"array","array":{"dataType":"refObject","ref":"InvestorLevelsRuleDto"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Network": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "name": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}],"required":true},
            "chainId": {"dataType":"double","required":true},
            "icon": {"dataType":"string","required":true},
            "rpcUrl": {"dataType":"string","required":true},
            "blockExplorerName": {"dataType":"string","required":true},
            "blockExplorerUrl": {"dataType":"string","required":true},
            "currencyDecimals": {"dataType":"double","required":true},
            "currencyName": {"dataType":"string","required":true},
            "currencySymbol": {"dataType":"string","required":true},
            "isTestNet": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateNetworkDto": {
        "dataType": "refObject",
        "properties": {
            "name": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}],"required":true},
            "chainId": {"dataType":"double","required":true},
            "icon": {"dataType":"string","required":true},
            "rpcUrl": {"dataType":"string","required":true},
            "blockExplorerName": {"dataType":"string","required":true},
            "blockExplorerUrl": {"dataType":"string","required":true},
            "currencyName": {"dataType":"string","required":true},
            "currencySymbol": {"dataType":"string","required":true},
            "currencyDecimals": {"dataType":"double","required":true},
            "isTestNet": {"dataType":"boolean","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateNetworkDto": {
        "dataType": "refObject",
        "properties": {
            "name": {"dataType":"union","subSchemas":[{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}]},{"dataType":"enum","enums":[null]}]},
            "chainId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "icon": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "rpcUrl": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "blockExplorerName": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "blockExplorerUrl": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "currencyName": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "currencySymbol": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "currencyDecimals": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "isTestNet": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Partner": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "title": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "image": {"dataType":"string","required":true},
            "link": {"dataType":"string","required":true},
            "status": {"dataType":"boolean","required":true},
            "priorityNumber": {"dataType":"double","required":true},
            "createdAt": {"dataType":"datetime","required":true},
            "updatedAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreatePartnerDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "image": {"dataType":"string","required":true},
            "link": {"dataType":"string","required":true},
            "status": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "priorityNumber": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdatePartnerDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "image": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "link": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "status": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "priorityNumber": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ProjectType": {
        "dataType": "refEnum",
        "enums": ["IDO","INO"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateSocialTaskDto": {
        "dataType": "refObject",
        "properties": {
            "socialMedia": {"ref":"SocialMedia","required":true},
            "taskTitle": {"dataType":"string","required":true},
            "taskDescription": {"dataType":"string","required":true},
            "actionTitle": {"dataType":"string","required":true},
            "actionLink": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateProjectDto": {
        "dataType": "refObject",
        "properties": {
            "projectName": {"dataType":"string","required":true},
            "projectType": {"ref":"ProjectType","required":true},
            "projectAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "projectCurrency": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "projectStartAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "projectEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "projectCurrencyAddress": {"dataType":"string","required":true},
            "projectCurrencyIcon": {"dataType":"string","required":true},
            "network": {"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}],"required":true},
            "tokenSymbol": {"dataType":"string","required":true},
            "tokenAddress": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "backgroundImage": {"dataType":"string","required":true},
            "avatar": {"dataType":"string","required":true},
            "previewImage": {"dataType":"string","required":true},
            "participateButton": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "showStickyMenu": {"dataType":"boolean","required":true},
            "linkTitle": {"dataType":"string","required":true},
            "subscribeStartAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "subscribeEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "whitelistProjectInfo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "whitelistBasicInfo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "socialTasks": {"dataType":"union","subSchemas":[{"dataType":"array","array":{"dataType":"refObject","ref":"CreateSocialTaskDto"}},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateProjectDto": {
        "dataType": "refObject",
        "properties": {
            "projectName": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "projectType": {"dataType":"union","subSchemas":[{"ref":"ProjectType"},{"dataType":"enum","enums":[null]}]},
            "projectAddress": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "projectCurrency": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "projectStartAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "projectEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "projectCurrencyAddress": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "projectCurrencyIcon": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "network": {"dataType":"union","subSchemas":[{"dataType":"union","subSchemas":[{"dataType":"enum","enums":["BSC"]},{"dataType":"enum","enums":["ETH"]},{"dataType":"enum","enums":["RINKEBY"]},{"dataType":"enum","enums":["BSC_TEST"]},{"dataType":"enum","enums":["FUJI"]},{"dataType":"enum","enums":["AVALANCHE"]},{"dataType":"enum","enums":["POLYGON"]},{"dataType":"enum","enums":["MUMBAI"]},{"dataType":"enum","enums":["HARMONY"]},{"dataType":"enum","enums":["HARMONY_TEST"]}]},{"dataType":"enum","enums":[null]}]},
            "tokenSymbol": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "tokenAddress": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "backgroundImage": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "avatar": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "previewImage": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "participateButton": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "showStickyMenu": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "linkTitle": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "subscribeStartAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "subscribeEndAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "whitelistProjectInfo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "whitelistBasicInfo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "socialTasks": {"dataType":"union","subSchemas":[{"dataType":"array","array":{"dataType":"refObject","ref":"CreateSocialTaskDto"}},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateSaleDto": {
        "dataType": "refObject",
        "properties": {
            "tokenHolder": {"dataType":"string","required":true},
            "totalSupply": {"dataType":"double","required":true},
            "headImage": {"dataType":"string","required":true},
            "hardCap": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "vesting": {"dataType":"array","array":{"dataType":"refObject","ref":"VestingItem"},"required":true},
            "minAllocation": {"dataType":"double","required":true},
            "maxAllocation": {"dataType":"double","required":true},
            "pricePerToken": {"dataType":"double","required":true},
            "projectId": {"dataType":"double","required":true},
            "gasLimit": {"dataType":"double","required":true},
            "gasPrice": {"dataType":"double","required":true},
            "hideAllocation": {"dataType":"boolean","required":true},
            "hideProgress": {"dataType":"boolean","required":true},
            "generatedTokenDecimals": {"dataType":"double","required":true},
            "generatedStableDecimals": {"dataType":"double","required":true},
            "exchangeRate": {"dataType":"double","required":true},
            "minTokenPart": {"dataType":"double","required":true},
            "handled": {"dataType":"boolean","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateSaleDto": {
        "dataType": "refObject",
        "properties": {
            "tokenHolder": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "totalSupply": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "headImage": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "hardCap": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "vesting": {"dataType":"union","subSchemas":[{"dataType":"array","array":{"dataType":"refObject","ref":"VestingItem"}},{"dataType":"enum","enums":[null]}]},
            "minAllocation": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "maxAllocation": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "pricePerToken": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "projectId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "gasLimit": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "gasPrice": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "hideAllocation": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "hideProgress": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "generatedTokenDecimals": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "generatedStableDecimals": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "exchangeRate": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "minTokenPart": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "handled": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "createShortLinkDto": {
        "dataType": "refObject",
        "properties": {
            "shortLink": {"dataType":"string","required":true},
            "source": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "updateShortLinkDto": {
        "dataType": "refObject",
        "properties": {
            "shortLink": {"dataType":"string"},
            "source": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateSocialTaskDto": {
        "dataType": "refObject",
        "properties": {
            "socialMedia": {"dataType":"union","subSchemas":[{"ref":"SocialMedia"},{"dataType":"enum","enums":[null]}]},
            "taskTitle": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "taskDescription": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "actionTitle": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "actionLink": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "TokenType": {
        "dataType": "refEnum",
        "enums": ["nft","aq","token","whitelist"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "Token": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "name": {"dataType":"string","required":true},
            "symbol": {"dataType":"string","required":true},
            "logo": {"dataType":"string","required":true},
            "type": {"ref":"TokenType","required":true},
            "investor": {"ref":"Investor","required":true},
            "investorId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateTokenDto": {
        "dataType": "refObject",
        "properties": {
            "symbol": {"dataType":"string","required":true},
            "name": {"dataType":"string","required":true},
            "logo": {"dataType":"string"},
            "investorId": {"dataType":"double"},
            "type": {"ref":"TokenType","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateTokenDto": {
        "dataType": "refObject",
        "properties": {
            "symbol": {"dataType":"string"},
            "name": {"dataType":"string"},
            "logo": {"dataType":"string"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyEvent": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "shortDescription": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "description": {"dataType":"string","required":true},
            "status": {"dataType":"boolean","required":true},
            "createdAt": {"dataType":"datetime","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateLoyaltyEventDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}],"required":true},
            "description": {"dataType":"string","required":true},
            "status": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateLoyaltyEventDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "status": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.BlockchainUser": {
        "dataType": "refEnum",
        "enums": ["blockchainUser"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateBlockchainUserLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "minTransactions": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "type": {"ref":"LoyaltyTaskType.BlockchainUser","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.CheckSpaceTwitter": {
        "dataType": "refEnum",
        "enums": ["checkSpaceTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateCheckSpaceTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.CheckSpaceTwitter","required":true},
            "description": {"dataType":"string","required":true},
            "redirectLink": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.CompletedOnboarding": {
        "dataType": "refEnum",
        "enums": ["completedOnboarding"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateCompletedOnboardingLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.CompletedOnboarding","required":true},
            "description": {"dataType":"string","required":true},
            "buttonText": {"dataType":"string","required":true},
            "linkTitle": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Email": {
        "dataType": "refEnum",
        "enums": ["email"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateEmailLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Email","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.FollowTwitter": {
        "dataType": "refEnum",
        "enums": ["followTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateFollowTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.FollowTwitter","required":true},
            "username": {"dataType":"string","required":true},
            "userId": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Quiz": {
        "dataType": "refEnum",
        "enums": ["quiz"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateQuizLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Quiz","required":true},
            "description": {"dataType":"string","required":true},
            "answers": {"dataType":"array","array":{"dataType":"string"},"required":true},
            "maxAnswers": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.JoinDiscord": {
        "dataType": "refEnum",
        "enums": ["joinDiscord"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateJoinDiscordLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.JoinDiscord","required":true},
            "serverId": {"dataType":"string","required":true,"validators":{"minLength":{"value":1}}},
            "inviteLink": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.JoinTelegram": {
        "dataType": "refEnum",
        "enums": ["joinTelegram"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateJoinTelegramLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.JoinTelegram","required":true},
            "description": {"dataType":"string","required":true},
            "chatId": {"dataType":"string","required":true},
            "inviteLink": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Medium": {
        "dataType": "refEnum",
        "enums": ["medium"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateMediumLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Medium","required":true},
            "link": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.MentionTwitter": {
        "dataType": "refEnum",
        "enums": ["mentionTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateMentionTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.MentionTwitter","required":true},
            "description": {"dataType":"string","required":true},
            "mentionUserName": {"dataType":"string","required":true},
            "mentionUserId": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.NativeHolder": {
        "dataType": "refEnum",
        "enums": ["nativeHolder"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateNativeHolderLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "minValue": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "type": {"ref":"LoyaltyTaskType.NativeHolder","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.NFT": {
        "dataType": "refEnum",
        "enums": ["nft"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateNFTLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "address": {"dataType":"string","required":true},
            "minTokenAmount": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "standard": {"ref":"NFTTypes","required":true},
            "type": {"ref":"LoyaltyTaskType.NFT","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Partner": {
        "dataType": "refEnum",
        "enums": ["partner"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreatePartnerLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Partner","required":true},
            "description": {"dataType":"string","required":true},
            "partnerTask": {"ref":"PartnerTask","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.ReferralLink": {
        "dataType": "refEnum",
        "enums": ["referralLink"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateReferralLinkLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.ReferralLink","required":true},
            "redirectLink": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.ReTweetQuoteTwitter": {
        "dataType": "refEnum",
        "enums": ["reTweetQuoteTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateReTweetQuoteTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.ReTweetQuoteTwitter","required":true},
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string","required":true},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.LikeTweetTwitter": {
        "dataType": "refEnum",
        "enums": ["likeTweetTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateLikeTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.LikeTweetTwitter","required":true},
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string","required":true},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateCommentTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.LikeTweetTwitter","required":true},
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.ReTweetTwitter": {
        "dataType": "refEnum",
        "enums": ["reTweetTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateReTweetTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.ReTweetTwitter","required":true},
            "tweetId": {"dataType":"string","required":true},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.RoleDiscord": {
        "dataType": "refEnum",
        "enums": ["roleDiscord"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateRoleDiscordLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.RoleDiscord","required":true},
            "serverId": {"dataType":"string","required":true,"validators":{"minLength":{"value":1}}},
            "roleId": {"dataType":"string","required":true},
            "roleName": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.SignUp": {
        "dataType": "refEnum",
        "enums": ["signUp"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateSignUpLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.SignUp","required":true},
            "description": {"dataType":"string","required":true},
            "onboardingTitle": {"dataType":"string","required":true},
            "onboardingDescription": {"dataType":"string","required":true},
            "isOnboardingTask": {"dataType":"boolean","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Suggestion": {
        "dataType": "refEnum",
        "enums": ["suggestion"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateSuggestionLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Suggestion","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Token": {
        "dataType": "refEnum",
        "enums": ["token"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateTokenLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "address": {"dataType":"string"},
            "minTokenAmount": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks"},
            "type": {"ref":"LoyaltyTaskType.Token","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.TweetTwitter": {
        "dataType": "refEnum",
        "enums": ["tweetTwitter"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateTweetTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.TweetTwitter","required":true},
            "tweetText": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.ValueHolder": {
        "dataType": "refEnum",
        "enums": ["valueHolder"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateValueHolderLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "minUSDValue": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "type": {"ref":"LoyaltyTaskType.ValueHolder","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.VisitLink": {
        "dataType": "refEnum",
        "enums": ["visitLink"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateVisitLinkLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.VisitLink","required":true},
            "link": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.WatchVideo": {
        "dataType": "refEnum",
        "enums": ["watchVideo"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateWatchVideoLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.WatchVideo","required":true},
            "description": {"dataType":"string","required":true},
            "onboardingTitle": {"dataType":"string"},
            "onboardingDescription": {"dataType":"string"},
            "videoId": {"dataType":"string","required":true},
            "isOnboardingTask": {"dataType":"boolean"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Daily": {
        "dataType": "refEnum",
        "enums": ["daily"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateDailyTasksDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Daily","required":true},
            "description": {"dataType":"string","required":true},
            "subTasks": {"dataType":"array","array":{"dataType":"any"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.CustomWebhook": {
        "dataType": "refEnum",
        "enums": ["customWebhook"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateCustomWebhookTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.CustomWebhook","required":true},
            "description": {"dataType":"string","required":true},
            "webhookDetails": {"ref":"webhookDetails","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.DEXLiquidityProvider": {
        "dataType": "refEnum",
        "enums": ["dexLiquidityProvider"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateDEXLiquidityProviderTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "contractAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "chainId": {"ref":"Networks","required":true},
            "methodAbi": {"dataType":"array","array":{"dataType":"any"},"required":true},
            "type": {"ref":"LoyaltyTaskType.DEXLiquidityProvider","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.ImageUpload": {
        "dataType": "refEnum",
        "enums": ["imageUpload"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateImageUploadTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "type": {"ref":"LoyaltyTaskType.ImageUpload","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Invite": {
        "dataType": "refEnum",
        "enums": ["invite"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateInviteTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "type": {"ref":"LoyaltyTaskType.Invite","required":true},
            "scorePercentage": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyTaskType.Bridge": {
        "dataType": "refEnum",
        "enums": ["allBridge"],
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateBridgeTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "bridgeAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "chainId": {"ref":"Networks","required":true},
            "methodAbi": {"dataType":"array","array":{"dataType":"any"},"required":true},
            "tokenAddress": {"dataType":"string","required":true},
            "threshold": {"dataType":"double"},
            "type": {"ref":"LoyaltyTaskType.Bridge","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateLoyaltyTaskDto": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"ref":"CreateBlockchainUserLoyaltyTaskDto"},{"ref":"CreateCheckSpaceTwitterLoyaltyTaskDto"},{"ref":"CreateCompletedOnboardingLoyaltyTaskDto"},{"ref":"CreateEmailLoyaltyTaskDto"},{"ref":"CreateFollowTwitterLoyaltyTaskDto"},{"ref":"CreateQuizLoyaltyTaskDto"},{"ref":"CreateJoinDiscordLoyaltyTaskDto"},{"ref":"CreateJoinTelegramLoyaltyTaskDto"},{"ref":"CreateMediumLoyaltyTaskDto"},{"ref":"CreateMentionTwitterLoyaltyTaskDto"},{"ref":"CreateNativeHolderLoyaltyTaskDto"},{"ref":"CreateNFTLoyaltyTaskDto"},{"ref":"CreatePartnerLoyaltyTaskDto"},{"ref":"CreateReferralLinkLoyaltyTaskDto"},{"ref":"CreateReTweetQuoteTwitterLoyaltyTaskDto"},{"ref":"CreateLikeTwitterLoyaltyTaskDto"},{"ref":"CreateCommentTwitterLoyaltyTaskDto"},{"ref":"CreateReTweetTwitterLoyaltyTaskDto"},{"ref":"CreateRoleDiscordLoyaltyTaskDto"},{"ref":"CreateSignUpLoyaltyTaskDto"},{"ref":"CreateSuggestionLoyaltyTaskDto"},{"ref":"CreateTokenLoyaltyTaskDto"},{"ref":"CreateTweetTwitterLoyaltyTaskDto"},{"ref":"CreateValueHolderLoyaltyTaskDto"},{"ref":"CreateVisitLinkLoyaltyTaskDto"},{"ref":"CreateWatchVideoLoyaltyTaskDto"},{"ref":"CreateDailyTasksDto"},{"ref":"CreateCustomWebhookTaskDto"},{"ref":"CreateDEXLiquidityProviderTaskDTO"},{"ref":"CreateImageUploadTaskDTO"},{"ref":"CreateInviteTaskDTO"},{"ref":"CreateBridgeTaskDTO"}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateLoyaltyProjectDto": {
        "dataType": "refObject",
        "properties": {
            "projectName": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "socialDescription": {"dataType":"string","required":true},
            "startAt": {"dataType":"datetime","required":true},
            "endAt": {"dataType":"datetime","required":true},
            "sortOrder": {"dataType":"double"},
            "claimingStartAt": {"dataType":"datetime"},
            "claimingEndAt": {"dataType":"datetime"},
            "linkTitle": {"dataType":"string","required":true},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "title": {"dataType":"string"},
            "tokensAmount": {"dataType":"double"},
            "loyaltyTasks": {"dataType":"array","array":{"dataType":"refAlias","ref":"CreateLoyaltyTaskDto"}},
            "partnerIds": {"dataType":"array","array":{"dataType":"double"},"required":true},
            "visible": {"dataType":"boolean"},
            "featured": {"dataType":"boolean"},
            "preview_img": {"dataType":"string"},
            "backgroundImage": {"dataType":"string"},
            "previewImage": {"dataType":"string"},
            "projectType": {"ref":"QuestType"},
            "eligibleUsersCount": {"dataType":"double"},
            "partnerLinkTitle": {"dataType":"string","required":true},
            "threshold": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateLoyaltyProjectDto": {
        "dataType": "refObject",
        "properties": {
            "projectName": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "socialDescription": {"dataType":"string"},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "claimingStartAt": {"dataType":"datetime"},
            "claimingEndAt": {"dataType":"datetime"},
            "minTokenAmount": {"dataType":"double"},
            "linkTitle": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "title": {"dataType":"string"},
            "partnerIds": {"dataType":"array","array":{"dataType":"double"}},
            "projectType": {"ref":"QuestType"},
            "threshold": {"dataType":"double"},
            "eligibleUsersCount": {"dataType":"double"},
            "visible": {"dataType":"boolean"},
            "previewImage": {"dataType":"string"},
            "backgroundImage": {"dataType":"string"},
            "preview_img": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "LoyaltyReward": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double","required":true},
            "amount": {"dataType":"double","required":true},
            "isClaimable": {"dataType":"boolean","required":true},
            "description": {"dataType":"string","required":true},
            "startPlace": {"dataType":"double","required":true},
            "endPlace": {"dataType":"double","required":true},
            "loyaltyProject": {"ref":"LoyaltyProject","required":true},
            "loyaltyProjectId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "token": {"ref":"Token","required":true},
            "tokenId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreateLoyaltyRewardDto": {
        "dataType": "refObject",
        "properties": {
            "id": {"dataType":"double"},
            "amount": {"dataType":"double","required":true},
            "isClaimable": {"dataType":"boolean","required":true},
            "description": {"dataType":"string","required":true},
            "startPlace": {"dataType":"double"},
            "endPlace": {"dataType":"double"},
            "loyaltyProjectId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "tokenId": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}],"required":true},
            "type": {"ref":"TokenType","required":true},
            "whiteListingName": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "ChangeStatusSuggestionDto": {
        "dataType": "refObject",
        "properties": {
            "confirmed": {"dataType":"array","array":{"dataType":"double"}},
            "rejected": {"dataType":"array","array":{"dataType":"double"}},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateBlockchainUserLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "minTransactions": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "type": {"ref":"LoyaltyTaskType.BlockchainUser","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateCheckSpaceTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.CheckSpaceTwitter"},
            "description": {"dataType":"string"},
            "redirectLink": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateCompletedOnboardingLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.CompletedOnboarding"},
            "description": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "buttonText": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "linkTitle": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateEmailLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Email"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateFollowTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.FollowTwitter"},
            "username": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "userId": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateQuizLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Quiz"},
            "description": {"dataType":"string"},
            "answers": {"dataType":"union","subSchemas":[{"dataType":"array","array":{"dataType":"string"}},{"dataType":"enum","enums":[null]}]},
            "maxAnswers": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateJoinDiscordLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.JoinDiscord"},
            "serverId": {"dataType":"string","validators":{"minLength":{"value":1}}},
            "inviteLink": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateJoinTelegramLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.JoinTelegram"},
            "description": {"dataType":"string"},
            "chatId": {"dataType":"string"},
            "inviteLink": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateMediumLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Medium"},
            "link": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateMentionTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.MentionTwitter"},
            "description": {"dataType":"string"},
            "mentionUserId": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "mentionUserName": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateNativeHolderLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "minValue": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "type": {"ref":"LoyaltyTaskType.NativeHolder","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateNFTLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "address": {"dataType":"string","required":true},
            "minTokenAmount": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "standard": {"ref":"NFTTypes","required":true},
            "type": {"ref":"LoyaltyTaskType.NFT","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdatePartnerLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Partner"},
            "description": {"dataType":"string"},
            "partnerTask": {"ref":"PartnerTask"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateReferralLinkLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.ReferralLink"},
            "redirectLink": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateReTweetQuoteTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.ReTweetQuoteTwitter"},
            "tweetId": {"dataType":"string"},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string"},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateReTweetTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.ReTweetTwitter"},
            "tweetId": {"dataType":"string"},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateRoleDiscordLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.RoleDiscord"},
            "serverId": {"dataType":"string","validators":{"minLength":{"value":1}}},
            "roleId": {"dataType":"string"},
            "roleName": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateSignUpLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.SignUp"},
            "description": {"dataType":"string"},
            "onboardingTitle": {"dataType":"string"},
            "onboardingDescription": {"dataType":"string"},
            "isOnboardingTask": {"dataType":"boolean"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateSuggestionLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Suggestion"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateTokenLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "address": {"dataType":"string"},
            "minTokenAmount": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks"},
            "type": {"ref":"LoyaltyTaskType.Token","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateTweetTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.TweetTwitter"},
            "tweetText": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateLikeTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.LikeTweetTwitter"},
            "tweetId": {"dataType":"string"},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string"},
            "additionalProgram": {"dataType":"union","subSchemas":[{"ref":"AdditionalProgram"},{"dataType":"enum","enums":[null]}]},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateCommentTwitterLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.LikeTweetTwitter"},
            "tweetId": {"dataType":"string"},
            "tweetLink": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateValueHolderLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "minUSDValue": {"dataType":"double","required":true},
            "chainId": {"ref":"Networks","required":true},
            "type": {"ref":"LoyaltyTaskType.ValueHolder","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateVisitLinkLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.VisitLink"},
            "link": {"dataType":"string"},
            "description": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateWatchVideoLoyaltyTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.WatchVideo"},
            "description": {"dataType":"string"},
            "onboardingTitle": {"dataType":"string"},
            "onboardingDescription": {"dataType":"string"},
            "videoId": {"dataType":"string"},
            "isOnboardingTask": {"dataType":"boolean"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateDailyTasksDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.Daily","required":true},
            "description": {"dataType":"string","required":true},
            "subTasks": {"dataType":"array","array":{"dataType":"any"},"required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateCustomWebhookTaskDto": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "type": {"ref":"LoyaltyTaskType.CustomWebhook","required":true},
            "description": {"dataType":"string","required":true},
            "webhookDetails": {"ref":"webhookDetails","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateDEXLiquidityProviderTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "contractAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "chainId": {"ref":"Networks","required":true},
            "methodAbi": {"dataType":"array","array":{"dataType":"string"},"required":true},
            "type": {"ref":"LoyaltyTaskType.DEXLiquidityProvider","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UploadImageUploadTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "points": {"dataType":"union","subSchemas":[{"dataType":"double"},{"dataType":"enum","enums":[null]}]},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "type": {"ref":"LoyaltyTaskType.ImageUpload","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateInviteTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "description": {"dataType":"string","required":true},
            "type": {"ref":"LoyaltyTaskType.Invite","required":true},
            "scorePercentage": {"dataType":"double","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateBridgeTaskDTO": {
        "dataType": "refObject",
        "properties": {
            "title": {"dataType":"string","required":true},
            "points": {"dataType":"double","required":true},
            "startAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "languages": {"dataType":"array","array":{"dataType":"string"}},
            "endAt": {"dataType":"union","subSchemas":[{"dataType":"datetime"},{"dataType":"enum","enums":[null]}]},
            "sortOrder": {"dataType":"double"},
            "required": {"dataType":"boolean"},
            "bridgeAddress": {"dataType":"string","required":true},
            "description": {"dataType":"string","required":true},
            "chainId": {"ref":"Networks","required":true},
            "methodAbi": {"dataType":"array","array":{"dataType":"any"},"required":true},
            "tokenAddress": {"dataType":"string","required":true},
            "threshold": {"dataType":"double"},
            "type": {"ref":"LoyaltyTaskType.Bridge","required":true},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdateLoyaltyTaskDto": {
        "dataType": "refAlias",
        "type": {"dataType":"union","subSchemas":[{"dataType":"intersection","subSchemas":[{"dataType":"union","subSchemas":[{"ref":"UpdateBlockchainUserLoyaltyTaskDto"},{"ref":"UpdateCheckSpaceTwitterLoyaltyTaskDto"},{"ref":"UpdateCompletedOnboardingLoyaltyTaskDto"},{"ref":"UpdateEmailLoyaltyTaskDto"},{"ref":"UpdateFollowTwitterLoyaltyTaskDto"},{"ref":"UpdateQuizLoyaltyTaskDto"},{"ref":"UpdateJoinDiscordLoyaltyTaskDto"},{"ref":"UpdateJoinTelegramLoyaltyTaskDto"},{"ref":"UpdateMediumLoyaltyTaskDto"},{"ref":"UpdateMentionTwitterLoyaltyTaskDto"},{"ref":"UpdateNativeHolderLoyaltyTaskDto"},{"ref":"UpdateNFTLoyaltyTaskDto"},{"ref":"UpdatePartnerLoyaltyTaskDto"},{"ref":"UpdateReferralLinkLoyaltyTaskDto"},{"ref":"UpdateReTweetQuoteTwitterLoyaltyTaskDto"},{"ref":"UpdateReTweetTwitterLoyaltyTaskDto"},{"ref":"UpdateRoleDiscordLoyaltyTaskDto"},{"ref":"UpdateSignUpLoyaltyTaskDto"},{"ref":"UpdateSuggestionLoyaltyTaskDto"},{"ref":"UpdateTokenLoyaltyTaskDto"},{"ref":"UpdateTweetTwitterLoyaltyTaskDto"},{"ref":"UpdateLikeTwitterLoyaltyTaskDto"},{"ref":"UpdateCommentTwitterLoyaltyTaskDto"},{"ref":"UpdateValueHolderLoyaltyTaskDto"},{"ref":"UpdateVisitLinkLoyaltyTaskDto"},{"ref":"UpdateWatchVideoLoyaltyTaskDto"},{"ref":"UpdateDailyTasksDto"},{"ref":"UpdateCustomWebhookTaskDto"},{"ref":"UpdateDEXLiquidityProviderTaskDTO"},{"ref":"UploadImageUploadTaskDTO"},{"ref":"UpdateInviteTaskDTO"},{"ref":"UpdateBridgeTaskDTO"}]},{"dataType":"nestedObjectLiteral","nestedProperties":{"id":{"dataType":"double"}}}]}],"validators":{}},
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "CreatePartnerProjectDto": {
        "dataType": "refObject",
        "properties": {
            "name": {"dataType":"string","required":true},
            "linkTitle": {"dataType":"string","required":true},
            "logo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "verificationIcon": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "localizationId": {"dataType":"string"},
            "shortDescription": {"dataType":"string"},
            "projectDescription": {"dataType":"string"},
            "socialDescription": {"dataType":"string"},
            "investorId": {"dataType":"double"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
    "UpdatePartnerProjectDto": {
        "dataType": "refObject",
        "properties": {
            "name": {"dataType":"string"},
            "logo": {"dataType":"union","subSchemas":[{"dataType":"string"},{"dataType":"enum","enums":[null]}]},
            "linkTitle": {"dataType":"string"},
            "verificationIcon": {"dataType":"union","subSchemas":[{"dataType":"boolean"},{"dataType":"enum","enums":[null]}]},
            "localizationId": {"dataType":"string"},
            "shortDescription": {"dataType":"string"},
            "projectDescription": {"dataType":"string"},
            "socialDescription": {"dataType":"string"},
            "investorId": {"dataType":"string"},
        },
        "additionalProperties": false,
    },
    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
};
const validationService = new ValidationService(models);

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

export function RegisterRoutes(app: express.Router) {
    // ###########################################################################################################
    //  NOTE: If you do not see routes for all of your controllers in this file, then you might not have informed tsoa of where to look
    //      Please look into the "controllerPathGlobs" config option described in the readme: https://github.com/lukeautry/tsoa
    // ###########################################################################################################
        app.post('/cpad/setup',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(CpadController)),
            ...(fetchMiddlewares<RequestHandler>(CpadController.prototype.createProject)),

            function CpadController_createProject(request: any, response: any, next: any) {
            const args = {
                    setupContractDto: {"in":"body","name":"setupContractDto","required":true,"ref":"SetupContractDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new CpadController();


              const promise = controller.createProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/cpad/mint',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(CpadController)),
            ...(fetchMiddlewares<RequestHandler>(CpadController.prototype.mintNfts)),

            function CpadController_mintNfts(request: any, response: any, next: any) {
            const args = {
                    mintContractDto: {"in":"body","name":"mintContractDto","required":true,"ref":"MintContractDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new CpadController();


              const promise = controller.mintNfts.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/healthcheck',
            ...(fetchMiddlewares<RequestHandler>(healthcheckController)),
            ...(fetchMiddlewares<RequestHandler>(healthcheckController.prototype.getHealthcheck)),

            function healthcheckController_getHealthcheck(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new healthcheckController();


              const promise = controller.getHealthcheck.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/login',
            ...(fetchMiddlewares<RequestHandler>(LoginController)),
            ...(fetchMiddlewares<RequestHandler>(LoginController.prototype.login)),

            function LoginController_login(request: any, response: any, next: any) {
            const args = {
                    loginDto: {"in":"body","name":"loginDto","required":true,"ref":"LoginDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoginController();


              const promise = controller.login.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/advertisement',
            ...(fetchMiddlewares<RequestHandler>(AdvertisementsController)),
            ...(fetchMiddlewares<RequestHandler>(AdvertisementsController.prototype.createAdvertisement)),

            function AdvertisementsController_createAdvertisement(request: any, response: any, next: any) {
            const args = {
                    createAdvertisementDto: {"in":"body","name":"createAdvertisementDto","required":true,"ref":"CreateAdvertisementDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new AdvertisementsController();


              const promise = controller.createAdvertisement.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/advertisement/:advertisementId',
            ...(fetchMiddlewares<RequestHandler>(AdvertisementsController)),
            ...(fetchMiddlewares<RequestHandler>(AdvertisementsController.prototype.updateAdvertisement)),

            function AdvertisementsController_updateAdvertisement(request: any, response: any, next: any) {
            const args = {
                    advertisementId: {"in":"path","name":"advertisementId","required":true,"dataType":"double"},
                    updateAdvertisementDto: {"in":"body","name":"updateAdvertisementDto","required":true,"ref":"UpdateAdvertisementDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new AdvertisementsController();


              const promise = controller.updateAdvertisement.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/advertisement/:advertisementId',
            ...(fetchMiddlewares<RequestHandler>(AdvertisementsController)),
            ...(fetchMiddlewares<RequestHandler>(AdvertisementsController.prototype.deleteAdvertisement)),

            function AdvertisementsController_deleteAdvertisement(request: any, response: any, next: any) {
            const args = {
                    advertisementId: {"in":"path","name":"advertisementId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new AdvertisementsController();


              const promise = controller.deleteAdvertisement.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/generate-decimals',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(DecimalsController)),
            ...(fetchMiddlewares<RequestHandler>(DecimalsController.prototype.calculateDecimalsAndExchangeRate)),

            function DecimalsController_calculateDecimalsAndExchangeRate(request: any, response: any, next: any) {
            const args = {
                    generateDataDto: {"in":"body","name":"generateDataDto","required":true,"ref":"GenerateDataDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new DecimalsController();


              const promise = controller.calculateDecimalsAndExchangeRate.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/email',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(EmailController)),
            ...(fetchMiddlewares<RequestHandler>(EmailController.prototype.getEmails)),

            function EmailController_getEmails(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new EmailController();


              const promise = controller.getEmails.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/email',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(EmailController)),
            ...(fetchMiddlewares<RequestHandler>(EmailController.prototype.saveEmails)),

            function EmailController_saveEmails(request: any, response: any, next: any) {
            const args = {
                    emails: {"in":"body","name":"emails","required":true,"dataType":"array","array":{"dataType":"string"}},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new EmailController();


              const promise = controller.saveEmails.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/event',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(EventsController)),
            ...(fetchMiddlewares<RequestHandler>(EventsController.prototype.getEvents)),

            function EventsController_getEvents(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new EventsController();


              const promise = controller.getEvents.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/event',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(EventsController)),
            ...(fetchMiddlewares<RequestHandler>(EventsController.prototype.createEvent)),

            function EventsController_createEvent(request: any, response: any, next: any) {
            const args = {
                    createEventDto: {"in":"body","name":"createEventDto","required":true,"ref":"CreateEventDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new EventsController();


              const promise = controller.createEvent.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/event/:eventId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(EventsController)),
            ...(fetchMiddlewares<RequestHandler>(EventsController.prototype.updateEvent)),

            function EventsController_updateEvent(request: any, response: any, next: any) {
            const args = {
                    eventId: {"in":"path","name":"eventId","required":true,"dataType":"double"},
                    updateEventDto: {"in":"body","name":"updateEventDto","required":true,"ref":"UpdateEventDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new EventsController();


              const promise = controller.updateEvent.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/event/:eventId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(EventsController)),
            ...(fetchMiddlewares<RequestHandler>(EventsController.prototype.deleteEvent)),

            function EventsController_deleteEvent(request: any, response: any, next: any) {
            const args = {
                    eventId: {"in":"path","name":"eventId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new EventsController();


              const promise = controller.deleteEvent.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/main',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController)),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController.prototype.getHeroSections)),

            function HeroSectionController_getHeroSections(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new HeroSectionController();


              const promise = controller.getHeroSections.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/main',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController)),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController.prototype.createHeroSection)),

            function HeroSectionController_createHeroSection(request: any, response: any, next: any) {
            const args = {
                    createHeroSectionDto: {"in":"body","name":"createHeroSectionDto","required":true,"ref":"CreateHeroSectionDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new HeroSectionController();


              const promise = controller.createHeroSection.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/main/:heroSectionId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController)),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController.prototype.updateHeroSection)),

            function HeroSectionController_updateHeroSection(request: any, response: any, next: any) {
            const args = {
                    heroSectionId: {"in":"path","name":"heroSectionId","required":true,"dataType":"double"},
                    updateHeroSectionDto: {"in":"body","name":"updateHeroSectionDto","required":true,"ref":"UpdateHeroSectionDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new HeroSectionController();


              const promise = controller.updateHeroSection.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/main/:heroSectionId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController)),
            ...(fetchMiddlewares<RequestHandler>(HeroSectionController.prototype.deleteHeroSection)),

            function HeroSectionController_deleteHeroSection(request: any, response: any, next: any) {
            const args = {
                    heroSectionId: {"in":"path","name":"heroSectionId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new HeroSectionController();


              const promise = controller.deleteHeroSection.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/image',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ImageController)),
            ...(fetchMiddlewares<RequestHandler>(ImageController.prototype.saveImage)),

            function ImageController_saveImage(request: any, response: any, next: any) {
            const args = {
                    req: {"in":"request","name":"req","required":true,"dataType":"object"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ImageController();


              const promise = controller.saveImage.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/investor-levels-rules',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(InvestorLevelRuleController)),
            ...(fetchMiddlewares<RequestHandler>(InvestorLevelRuleController.prototype.getInvestorLevelsRules)),

            function InvestorLevelRuleController_getInvestorLevelsRules(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new InvestorLevelRuleController();


              const promise = controller.getInvestorLevelsRules.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/investor-levels-rules',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(InvestorLevelRuleController)),
            ...(fetchMiddlewares<RequestHandler>(InvestorLevelRuleController.prototype.createOrReplaceInvestorLevelsRule)),

            function InvestorLevelRuleController_createOrReplaceInvestorLevelsRule(request: any, response: any, next: any) {
            const args = {
                    createOrReplaceInvestorLevelsRuleDto: {"in":"body","name":"createOrReplaceInvestorLevelsRuleDto","required":true,"ref":"CreateOrReplaceInvestorLevelsRuleDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new InvestorLevelRuleController();


              const promise = controller.createOrReplaceInvestorLevelsRule.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/network',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(NetworkController)),
            ...(fetchMiddlewares<RequestHandler>(NetworkController.prototype.getNetwork)),

            function NetworkController_getNetwork(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new NetworkController();


              const promise = controller.getNetwork.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/network',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(NetworkController)),
            ...(fetchMiddlewares<RequestHandler>(NetworkController.prototype.createNetwork)),

            function NetworkController_createNetwork(request: any, response: any, next: any) {
            const args = {
                    createNetworkDto: {"in":"body","name":"createNetworkDto","required":true,"ref":"CreateNetworkDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new NetworkController();


              const promise = controller.createNetwork.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/network/:networkId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(NetworkController)),
            ...(fetchMiddlewares<RequestHandler>(NetworkController.prototype.updateNetworkById)),

            function NetworkController_updateNetworkById(request: any, response: any, next: any) {
            const args = {
                    networkId: {"in":"path","name":"networkId","required":true,"dataType":"double"},
                    updateNetworkDto: {"in":"body","name":"updateNetworkDto","required":true,"ref":"UpdateNetworkDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new NetworkController();


              const promise = controller.updateNetworkById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/network/:networkId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(NetworkController)),
            ...(fetchMiddlewares<RequestHandler>(NetworkController.prototype.deleteNetworkById)),

            function NetworkController_deleteNetworkById(request: any, response: any, next: any) {
            const args = {
                    networkId: {"in":"path","name":"networkId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new NetworkController();


              const promise = controller.deleteNetworkById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/partner',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerController.prototype.getPartners)),

            function PartnerController_getPartners(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerController();


              const promise = controller.getPartners.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/partner',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerController.prototype.createPartner)),

            function PartnerController_createPartner(request: any, response: any, next: any) {
            const args = {
                    createPartnerDto: {"in":"body","name":"createPartnerDto","required":true,"ref":"CreatePartnerDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerController();


              const promise = controller.createPartner.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/partner/:partnerId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerController.prototype.updatePartner)),

            function PartnerController_updatePartner(request: any, response: any, next: any) {
            const args = {
                    partnerId: {"in":"path","name":"partnerId","required":true,"dataType":"double"},
                    updatePartnerDto: {"in":"body","name":"updatePartnerDto","required":true,"ref":"UpdatePartnerDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerController();


              const promise = controller.updatePartner.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/partner/:partnerId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerController.prototype.deletePartner)),

            function PartnerController_deletePartner(request: any, response: any, next: any) {
            const args = {
                    partnerId: {"in":"path","name":"partnerId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerController();


              const promise = controller.deletePartner.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ProjectController)),
            ...(fetchMiddlewares<RequestHandler>(ProjectController.prototype.getProjectById)),

            function ProjectController_getProjectById(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ProjectController();


              const promise = controller.getProjectById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/project',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ProjectController)),
            ...(fetchMiddlewares<RequestHandler>(ProjectController.prototype.createProject)),

            function ProjectController_createProject(request: any, response: any, next: any) {
            const args = {
                    createProjectDto: {"in":"body","name":"createProjectDto","required":true,"ref":"CreateProjectDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ProjectController();


              const promise = controller.createProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ProjectController)),
            ...(fetchMiddlewares<RequestHandler>(ProjectController.prototype.updateProject)),

            function ProjectController_updateProject(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    updateProjectDto: {"in":"body","name":"updateProjectDto","required":true,"ref":"UpdateProjectDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ProjectController();


              const promise = controller.updateProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ProjectController)),
            ...(fetchMiddlewares<RequestHandler>(ProjectController.prototype.deleteProject)),

            function ProjectController_deleteProject(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ProjectController();


              const promise = controller.deleteProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/project/:projectId/whitelist',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ProjectController)),
            ...(fetchMiddlewares<RequestHandler>(ProjectController.prototype.getWhitelistedCandidates)),

            function ProjectController_getWhitelistedCandidates(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ProjectController();


              const promise = controller.getWhitelistedCandidates.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/is-registered/twitter/:twitterUsername',
            ...(fetchMiddlewares<RequestHandler>(IsRegisteredByLoginMethod)),
            ...(fetchMiddlewares<RequestHandler>(IsRegisteredByLoginMethod.prototype.getUserByTwitterUsername)),

            function IsRegisteredByLoginMethod_getUserByTwitterUsername(request: any, response: any, next: any) {
            const args = {
                    twitterUsername: {"in":"path","name":"twitterUsername","required":true,"dataType":"string"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new IsRegisteredByLoginMethod();


              const promise = controller.getUserByTwitterUsername.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/is-registered/google/:googleUsername',
            ...(fetchMiddlewares<RequestHandler>(IsRegisteredByLoginMethod)),
            ...(fetchMiddlewares<RequestHandler>(IsRegisteredByLoginMethod.prototype.getUserByGoogleUsername)),

            function IsRegisteredByLoginMethod_getUserByGoogleUsername(request: any, response: any, next: any) {
            const args = {
                    googleUsername: {"in":"path","name":"googleUsername","required":true,"dataType":"string"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new IsRegisteredByLoginMethod();


              const promise = controller.getUserByGoogleUsername.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/sale',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SaleController)),
            ...(fetchMiddlewares<RequestHandler>(SaleController.prototype.createSale)),

            function SaleController_createSale(request: any, response: any, next: any) {
            const args = {
                    createSaleDto: {"in":"body","name":"createSaleDto","required":true,"ref":"CreateSaleDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SaleController();


              const promise = controller.createSale.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/sale/:saleId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SaleController)),
            ...(fetchMiddlewares<RequestHandler>(SaleController.prototype.updateSale)),

            function SaleController_updateSale(request: any, response: any, next: any) {
            const args = {
                    saleId: {"in":"path","name":"saleId","required":true,"dataType":"double"},
                    updateSaleDto: {"in":"body","name":"updateSaleDto","required":true,"ref":"UpdateSaleDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SaleController();


              const promise = controller.updateSale.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/sale/:saleId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SaleController)),
            ...(fetchMiddlewares<RequestHandler>(SaleController.prototype.deleteSale)),

            function SaleController_deleteSale(request: any, response: any, next: any) {
            const args = {
                    saleId: {"in":"path","name":"saleId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SaleController();


              const promise = controller.deleteSale.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/sale/:saleId/deploy',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SaleController)),
            ...(fetchMiddlewares<RequestHandler>(SaleController.prototype.deploySale)),

            function SaleController_deploySale(request: any, response: any, next: any) {
            const args = {
                    saleId: {"in":"path","name":"saleId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SaleController();


              const promise = controller.deploySale.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/short-link',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController)),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController.prototype.getAllShortLinks)),

            function ShortLinkController_getAllShortLinks(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ShortLinkController();


              const promise = controller.getAllShortLinks.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/short-link',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController)),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController.prototype.addShortLink)),

            function ShortLinkController_addShortLink(request: any, response: any, next: any) {
            const args = {
                    shortLinkDto: {"in":"body","name":"shortLinkDto","required":true,"ref":"createShortLinkDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ShortLinkController();


              const promise = controller.addShortLink.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/short-link/:id',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController)),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController.prototype.updateShortLink)),

            function ShortLinkController_updateShortLink(request: any, response: any, next: any) {
            const args = {
                    id: {"in":"path","name":"id","required":true,"dataType":"double"},
                    shortLinkDto: {"in":"body","name":"shortLinkDto","required":true,"ref":"updateShortLinkDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ShortLinkController();


              const promise = controller.updateShortLink.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/short-link/:id',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController)),
            ...(fetchMiddlewares<RequestHandler>(ShortLinkController.prototype.deleteShortLink)),

            function ShortLinkController_deleteShortLink(request: any, response: any, next: any) {
            const args = {
                    id: {"in":"path","name":"id","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new ShortLinkController();


              const promise = controller.deleteShortLink.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/project/:projectId/socialtask',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController)),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController.prototype.getSocialTasksByProjectId)),

            function SocialTaskController_getSocialTasksByProjectId(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SocialTaskController();


              const promise = controller.getSocialTasksByProjectId.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/project/:projectId/socialtask',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController)),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController.prototype.createSocialTaskByProjectId)),

            function SocialTaskController_createSocialTaskByProjectId(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    createSocialTaskDto: {"in":"body","name":"createSocialTaskDto","required":true,"ref":"CreateSocialTaskDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SocialTaskController();


              const promise = controller.createSocialTaskByProjectId.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/project/:projectId/socialtask/:socialTaskId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController)),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController.prototype.updateSocialTaskByProjectId)),

            function SocialTaskController_updateSocialTaskByProjectId(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    socialTaskId: {"in":"path","name":"socialTaskId","required":true,"dataType":"double"},
                    updateSocialTaskDto: {"in":"body","name":"updateSocialTaskDto","required":true,"ref":"UpdateSocialTaskDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SocialTaskController();


              const promise = controller.updateSocialTaskByProjectId.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/project/:projectId/socialtask/:socialTaskId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController)),
            ...(fetchMiddlewares<RequestHandler>(SocialTaskController.prototype.deleteSocialTask)),

            function SocialTaskController_deleteSocialTask(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    socialTaskId: {"in":"path","name":"socialTaskId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new SocialTaskController();


              const promise = controller.deleteSocialTask.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/token',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(TokenController)),
            ...(fetchMiddlewares<RequestHandler>(TokenController.prototype.getToken)),

            function TokenController_getToken(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new TokenController();


              const promise = controller.getToken.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/token',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(TokenController)),
            ...(fetchMiddlewares<RequestHandler>(TokenController.prototype.createToken)),

            function TokenController_createToken(request: any, response: any, next: any) {
            const args = {
                    createTokenDto: {"in":"body","name":"createTokenDto","required":true,"ref":"CreateTokenDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new TokenController();


              const promise = controller.createToken.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/token/:tokenId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(TokenController)),
            ...(fetchMiddlewares<RequestHandler>(TokenController.prototype.updateTokenById)),

            function TokenController_updateTokenById(request: any, response: any, next: any) {
            const args = {
                    tokenId: {"in":"path","name":"tokenId","required":true,"dataType":"double"},
                    updateTokenDto: {"in":"body","name":"updateTokenDto","required":true,"ref":"UpdateTokenDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new TokenController();


              const promise = controller.updateTokenById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/token/:tokenId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(TokenController)),
            ...(fetchMiddlewares<RequestHandler>(TokenController.prototype.deleteTokenById)),

            function TokenController_deleteTokenById(request: any, response: any, next: any) {
            const args = {
                    tokenId: {"in":"path","name":"tokenId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new TokenController();


              const promise = controller.deleteTokenById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/twitter',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(TwitterController)),
            ...(fetchMiddlewares<RequestHandler>(TwitterController.prototype.sendAllCompletedTasksToTwitterService)),

            function TwitterController_sendAllCompletedTasksToTwitterService(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new TwitterController();


              const promise = controller.sendAllCompletedTasksToTwitterService.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-event',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController.prototype.getLoyaltyEvents)),

            function LoyaltyEventsController_getLoyaltyEvents(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyEventsController();


              const promise = controller.getLoyaltyEvents.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/loyalty-event',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController.prototype.createLoyaltyEvent)),

            function LoyaltyEventsController_createLoyaltyEvent(request: any, response: any, next: any) {
            const args = {
                    createEventDto: {"in":"body","name":"createEventDto","required":true,"ref":"CreateLoyaltyEventDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyEventsController();


              const promise = controller.createLoyaltyEvent.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/loyalty-event/:loyaltyEventId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController.prototype.updateLoyaltyEvent)),

            function LoyaltyEventsController_updateLoyaltyEvent(request: any, response: any, next: any) {
            const args = {
                    loyaltyEventId: {"in":"path","name":"loyaltyEventId","required":true,"dataType":"double"},
                    updateEventDto: {"in":"body","name":"updateEventDto","required":true,"ref":"UpdateLoyaltyEventDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyEventsController();


              const promise = controller.updateLoyaltyEvent.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/loyalty-event/:loyaltyEventId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyEventsController.prototype.deleteLoyaltyEvent)),

            function LoyaltyEventsController_deleteLoyaltyEvent(request: any, response: any, next: any) {
            const args = {
                    loyaltyEventId: {"in":"path","name":"loyaltyEventId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyEventsController();


              const promise = controller.deleteLoyaltyEvent.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController.prototype.getLoyaltyProjects)),

            function LoyaltyProjectController_getLoyaltyProjects(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectController();


              const promise = controller.getLoyaltyProjects.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController.prototype.getProjectById)),

            function LoyaltyProjectController_getProjectById(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectController();


              const promise = controller.getProjectById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/loyalty-project',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController.prototype.createLoyaltyProject)),

            function LoyaltyProjectController_createLoyaltyProject(request: any, response: any, next: any) {
            const args = {
                    createProjectDto: {"in":"body","name":"createProjectDto","required":true,"ref":"CreateLoyaltyProjectDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectController();


              const promise = controller.createLoyaltyProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/loyalty-project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController.prototype.updateLoyaltyProject)),

            function LoyaltyProjectController_updateLoyaltyProject(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    updateProjectDto: {"in":"body","name":"updateProjectDto","required":true,"ref":"UpdateLoyaltyProjectDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectController();


              const promise = controller.updateLoyaltyProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/loyalty-project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController.prototype.removeLoyaltyProject)),

            function LoyaltyProjectController_removeLoyaltyProject(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectController();


              const promise = controller.removeLoyaltyProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project/:projectId/rewards',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectController.prototype.getLoyaltyProjectRewards)),

            function LoyaltyProjectController_getLoyaltyProjectRewards(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectController();


              const promise = controller.getLoyaltyProjectRewards.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/loyalty-project-progresses/update-trending-projects',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectProgressesController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectProgressesController.prototype.updateTrendingProjects)),

            function LoyaltyProjectProgressesController_updateTrendingProjects(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectProgressesController();


              const promise = controller.updateTrendingProjects.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project-progresses/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectProgressesController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyProjectProgressesController.prototype.getProjectById)),

            function LoyaltyProjectProgressesController_getProjectById(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyProjectProgressesController();


              const promise = controller.getProjectById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project/:projectId/loyalty-reward',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController.prototype.getLoyaltyRewards)),

            function LoyaltyRewardController_getLoyaltyRewards(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyRewardController();


              const promise = controller.getLoyaltyRewards.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project/:projectId/loyalty-reward/:loyaltyRewardId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController.prototype.getProjectById)),

            function LoyaltyRewardController_getProjectById(request: any, response: any, next: any) {
            const args = {
                    loyaltyRewardId: {"in":"path","name":"loyaltyRewardId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyRewardController();


              const promise = controller.getProjectById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/loyalty-project/:projectId/loyalty-reward',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController.prototype.createLoyaltyReward)),

            function LoyaltyRewardController_createLoyaltyReward(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    rewards: {"in":"body","name":"rewards","required":true,"dataType":"array","array":{"dataType":"refObject","ref":"CreateLoyaltyRewardDto"}},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyRewardController();


              const promise = controller.createLoyaltyReward.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/loyalty-project/:projectId/loyalty-reward/:loyaltyRewardId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyRewardController.prototype.deleteLoyaltyReward)),

            function LoyaltyRewardController_deleteLoyaltyReward(request: any, response: any, next: any) {
            const args = {
                    loyaltyRewardId: {"in":"path","name":"loyaltyRewardId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyRewardController();


              const promise = controller.deleteLoyaltyReward.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-suggestion',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltySuggestionController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltySuggestionController.prototype.getLoyaltySuggestions)),

            function LoyaltySuggestionController_getLoyaltySuggestions(request: any, response: any, next: any) {
            const args = {
                    req: {"in":"request","name":"req","required":true,"dataType":"object"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltySuggestionController();


              const promise = controller.getLoyaltySuggestions.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/loyalty-suggestion',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltySuggestionController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltySuggestionController.prototype.setStatusLoyaltySuggestion)),

            function LoyaltySuggestionController_setStatusLoyaltySuggestion(request: any, response: any, next: any) {
            const args = {
                    statusDto: {"in":"body","name":"statusDto","required":true,"ref":"ChangeStatusSuggestionDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltySuggestionController();


              const promise = controller.setStatusLoyaltySuggestion.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project/:projectId/loyalty-task',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController.prototype.getLoyaltyTasks)),

            function LoyaltyTaskController_getLoyaltyTasks(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyTaskController();


              const promise = controller.getLoyaltyTasks.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/loyalty-project/:projectId/loyalty-task/:loyaltyTaskId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController.prototype.getProjectById)),

            function LoyaltyTaskController_getProjectById(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    loyaltyTaskId: {"in":"path","name":"loyaltyTaskId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyTaskController();


              const promise = controller.getProjectById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/loyalty-project/:projectId/loyalty-task',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController.prototype.createLoyaltyTask)),

            function LoyaltyTaskController_createLoyaltyTask(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    createTaskDto: {"in":"body","name":"createTaskDto","required":true,"ref":"CreateLoyaltyTaskDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyTaskController();


              const promise = controller.createLoyaltyTask.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/loyalty-project/:projectId/loyalty-task/:loyaltyTaskId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController.prototype.updateLoyaltyTask)),

            function LoyaltyTaskController_updateLoyaltyTask(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    loyaltyTaskId: {"in":"path","name":"loyaltyTaskId","required":true,"dataType":"double"},
                    updateLoyaltyTaskDto: {"in":"body","name":"updateLoyaltyTaskDto","required":true,"ref":"UpdateLoyaltyTaskDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyTaskController();


              const promise = controller.updateLoyaltyTask.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/loyalty-project/:projectId/loyalty-task/:loyaltyTaskId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController)),
            ...(fetchMiddlewares<RequestHandler>(LoyaltyTaskController.prototype.deleteLoyaltyTask)),

            function LoyaltyTaskController_deleteLoyaltyTask(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    loyaltyTaskId: {"in":"path","name":"loyaltyTaskId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new LoyaltyTaskController();


              const promise = controller.deleteLoyaltyTask.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/partner-project',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController.prototype.getPartnerProjects)),

            function PartnerProjectController_getPartnerProjects(request: any, response: any, next: any) {
            const args = {
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerProjectController();


              const promise = controller.getPartnerProjects.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.get('/admin/partner-project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController.prototype.getProjectById)),

            function PartnerProjectController_getProjectById(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerProjectController();


              const promise = controller.getProjectById.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.post('/admin/partner-project',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController.prototype.createPartnerProject)),

            function PartnerProjectController_createPartnerProject(request: any, response: any, next: any) {
            const args = {
                    createProjectDto: {"in":"body","name":"createProjectDto","required":true,"ref":"CreatePartnerProjectDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerProjectController();


              const promise = controller.createPartnerProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.put('/admin/partner-project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController.prototype.updatePartnerProject)),

            function PartnerProjectController_updatePartnerProject(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
                    updateProjectDto: {"in":"body","name":"updateProjectDto","required":true,"ref":"UpdatePartnerProjectDto"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerProjectController();


              const promise = controller.updatePartnerProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        app.delete('/admin/partner-project/:projectId',
            authenticateMiddleware([{"jwt":[]}]),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController)),
            ...(fetchMiddlewares<RequestHandler>(PartnerProjectController.prototype.deletePartnerProject)),

            function PartnerProjectController_deletePartnerProject(request: any, response: any, next: any) {
            const args = {
                    projectId: {"in":"path","name":"projectId","required":true,"dataType":"double"},
            };

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            let validatedArgs: any[] = [];
            try {
                validatedArgs = getValidatedArgs(args, request, response);

                const controller = new PartnerProjectController();


              const promise = controller.deletePartnerProject.apply(controller, validatedArgs as any);
              promiseHandler(controller, promise, response, undefined, next);
            } catch (err) {
                return next(err);
            }
        });
        // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa


    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    function authenticateMiddleware(security: TsoaRoute.Security[] = []) {
        return async function runAuthenticationMiddleware(request: any, _response: any, next: any) {

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            // keep track of failed auth attempts so we can hand back the most
            // recent one.  This behavior was previously existing so preserving it
            // here
            const failedAttempts: any[] = [];
            const pushAndRethrow = (error: any) => {
                failedAttempts.push(error);
                throw error;
            };

            const secMethodOrPromises: Promise<any>[] = [];
            for (const secMethod of security) {
                if (Object.keys(secMethod).length > 1) {
                    const secMethodAndPromises: Promise<any>[] = [];

                    for (const name in secMethod) {
                        secMethodAndPromises.push(
                            expressAuthentication(request, name, secMethod[name])
                                .catch(pushAndRethrow)
                        );
                    }

                    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

                    secMethodOrPromises.push(Promise.all(secMethodAndPromises)
                        .then(users => { return users[0]; }));
                } else {
                    for (const name in secMethod) {
                        secMethodOrPromises.push(
                            expressAuthentication(request, name, secMethod[name])
                                .catch(pushAndRethrow)
                        );
                    }
                }
            }

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

            try {
                request['user'] = await promiseAny(secMethodOrPromises);
                next();
            }
            catch(err) {
                // Show most recent error as response
                const error = failedAttempts.pop();
                error.status = error.status || 401;
                next(error);
            }

            // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
        }
    }

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    function isController(object: any): object is Controller {
        return 'getHeaders' in object && 'getStatus' in object && 'setStatus' in object;
    }

    function promiseHandler(controllerObj: any, promise: any, response: any, successStatus: any, next: any) {
        return Promise.resolve(promise)
            .then((data: any) => {
                let statusCode = successStatus;
                let headers;
                if (isController(controllerObj)) {
                    headers = controllerObj.getHeaders();
                    statusCode = controllerObj.getStatus() || statusCode;
                }

                // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

                returnHandler(response, statusCode, data, headers)
            })
            .catch((error: any) => next(error));
    }

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    function returnHandler(response: any, statusCode?: number, data?: any, headers: any = {}) {
        if (response.headersSent) {
            return;
        }
        Object.keys(headers).forEach((name: string) => {
            response.set(name, headers[name]);
        });
        if (data && typeof data.pipe === 'function' && data.readable && typeof data._read === 'function') {
            data.pipe(response);
        } else if (data !== null && data !== undefined) {
            response.status(statusCode || 200).json(data);
        } else {
            response.status(statusCode || 204).end();
        }
    }

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    function responder(response: any): TsoaResponse<HttpStatusCodeLiteral, unknown>  {
        return function(status, data, headers) {
            returnHandler(response, status, data, headers);
        };
    };

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

    function getValidatedArgs(args: any, request: any, response: any): any[] {
        const fieldErrors: FieldErrors  = {};
        const values = Object.keys(args).map((key) => {
            const name = args[key].name;
            switch (args[key].in) {
                case 'request':
                    return request;
                case 'query':
                    return validationService.ValidateParam(args[key], request.query[name], name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                case 'path':
                    return validationService.ValidateParam(args[key], request.params[name], name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                case 'header':
                    return validationService.ValidateParam(args[key], request.header(name), name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                case 'body':
                    return validationService.ValidateParam(args[key], request.body, name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                case 'body-prop':
                    return validationService.ValidateParam(args[key], request.body[name], name, fieldErrors, 'body.', {"noImplicitAdditionalProperties":"throw-on-extras"});
                case 'formData':
                    if (args[key].dataType === 'file') {
                        return validationService.ValidateParam(args[key], request.file, name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                    } else if (args[key].dataType === 'array' && args[key].array.dataType === 'file') {
                        return validationService.ValidateParam(args[key], request.files, name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                    } else {
                        return validationService.ValidateParam(args[key], request.body[name], name, fieldErrors, undefined, {"noImplicitAdditionalProperties":"throw-on-extras"});
                    }
                case 'res':
                    return responder(response);
            }
        });

        if (Object.keys(fieldErrors).length > 0) {
            throw new ValidateError(fieldErrors, '');
        }
        return values;
    }

    // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
}

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
