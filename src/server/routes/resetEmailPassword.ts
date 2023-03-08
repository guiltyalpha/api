import express from 'express';
import { emailUserModel } from '../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { twilioApiService } from '../../shared/services/apis/twilioApiService';
import { SmsConfirmationCodeDto } from '../types/dto/TwilioVerificationDto';
import { checkEmailAndSmsLimits } from '../services/resetEmailPassword';
import { sendGridApiService } from '../../shared/services/apis/sendGridApiService';
export const resetEmailUserPassword = express.Router();

function isValidEmail(email: string): boolean {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(email);
}

resetEmailUserPassword.get('/reset-password/check-email/:email', async (req, res, next) => {
    try {
        const email = req.params.email;
        const emailUser = await emailUserModel.getByEmail(email);

        if (!isValidEmail(email)) {
            throw new BadRequestError(BadRequestTypes.EmailIsNotValid);
        }

        if (!emailUser) {
            throw new BadRequestError(BadRequestTypes.UserWithEmailDoesNotExist);
        }

        res.send({ success: true });
    } catch (err) {
        next(err);
    }
});

resetEmailUserPassword.post('/reset-password/send-verification', async (req, res, next) => {
    try {
        const emailUser = await checkEmailAndSmsLimits(req.body.email);
        if (emailUser.investor?.twoFactorAuth.phoneNumber) {
            await twilioApiService.sendCode(emailUser.investor.twoFactorAuth.phoneNumber);
            return { success: true }
        }

        return { success: false }
    } catch (err) {
        next(err);
    }
});

resetEmailUserPassword.post('/reset-password/confirm-verification', async (req, res, next) => {
    try {
        const emailUser = await checkEmailAndSmsLimits(req.body.email);
        if (emailUser.investor?.twoFactorAuth.phoneNumber) {
            const validatedSmsConfirmationCodeDtoData = await bodyValidator(SmsConfirmationCodeDto, req.body);
            const result = await twilioApiService.fetchVerified(req.body.phone, validatedSmsConfirmationCodeDtoData.code);

            if (result.status === 'approved' && result.valid === true) {
                return { success: true }
            } else {
                return { success: false }
            }
        }
    } catch (err) {
        next(err);
    }
});

resetEmailUserPassword.post('/reset-password/send-reset-link', async (req, res, next) => {
    try {
        //const emailUser = await emailUserModel.getByEmail(req.body.email);
        //sendGridApiService.sendEmail()
    } catch (err) {
        next(err);
    }
});

