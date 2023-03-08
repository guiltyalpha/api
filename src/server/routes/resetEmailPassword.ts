import express from 'express';
import { emailUserModel } from '../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { bodyValidator } from '../../shared/helpers/bodyValidator';
import { twilioApiService } from '../../shared/services/apis/twilioApiService';
import { SmsConfirmationCodeDto } from '../types/dto/TwilioVerificationDto';
import { checkEmailAndSmsLimits } from '../services/resetEmailPassword';
import { sendGridApiService } from '../../shared/services/apis/sendGridApiService';
import { EmailUser } from '../../../src/db/entity/EmailUser';
import { signResetEmailPasswordToken, verifyResetEmailPasswordToken } from '../services/entry/jwt';
import { getConfig } from '../config';
import * as bcrypt from 'bcrypt';

const { FORNTEND_DOMAIN } = getConfig();

export const resetEmailUserPassword = express.Router();

function isValidEmail(email: string): boolean {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(email);
}

async function validateResetPasswordEmail(email: string): Promise<{ isValidEmail: boolean, emailUser: EmailUser }> {
    const emailUser = await emailUserModel.getByEmail(email);

    if (!isValidEmail(email)) {
        throw new BadRequestError(BadRequestTypes.EmailIsNotValid);
    }

    if (!emailUser) {
        throw new BadRequestError(BadRequestTypes.UserWithEmailDoesNotExist);
    }

    return { isValidEmail: true, emailUser };
}

resetEmailUserPassword.get('/reset-password/check-email/:email', async (req, res, next) => {
    try {
        const { isValidEmail } = await validateResetPasswordEmail(req.params.email);
        if (isValidEmail) {
            res.send({ success: true });
        } else {
            res.send({ success: false });
        }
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
                await emailUserModel.setIsResetPasswordVerified(emailUser.id, true);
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
        const { isValidEmail, emailUser } = await validateResetPasswordEmail(req.body.email);
        if (isValidEmail && emailUser.isResetPasswordVerified) {
            const token = signResetEmailPasswordToken(emailUser.id);
            await sendGridApiService.sendEmail(
                emailUser.email,
                'Reset your password',
                `<p>To reset your password, click the link below: <a href="${FORNTEND_DOMAIN}/login?token=${token}">continue</a> to reset password flow</p>`
            )
            res.send({ success: true });
        } else {
            res.send({ success: false });
        }
    } catch (err) {
        next(err);
    }
});

resetEmailUserPassword.post('/reset-password', async (req, res, next) => {
    try {
        const { token, newPassword, confirmNewPassword } = req.body;
        const { emailUserId } = verifyResetEmailPasswordToken(token);
        const emailUser = await emailUserModel.getOneById(emailUserId);

        if (!emailUser) throw new BadRequestError(BadRequestTypes.EmailIsNotValid);
        if (emailUser!.isResetPasswordVerified) throw new BadRequestError(BadRequestTypes.ResetCodeIsNotValid);

        if (newPassword === confirmNewPassword) {
            await emailUserModel.setIsResetPasswordVerified(emailUserId, false);
            const password = await bcrypt.hash(newPassword, 10);
            await emailUserModel.setPassword(emailUserId, password);
            res.send({ success: true })
        } else {
            throw new BadRequestError(BadRequestTypes.PasswordNotMatch);
        }
    } catch (err) {
        next(err);
    }
});

