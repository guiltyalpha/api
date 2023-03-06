import express from 'express';
import { emailUserModel } from '../../db/models/emailUserModel';
import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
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

        if(!emailUser) {
            throw new BadRequestError(BadRequestTypes.UserWithEmailDoesNotExist);
        }

        res.send({ success: true });
    } catch (err) {
        next(err);
    }
});

resetEmailUserPassword.post('/reset-password/send-verification', async (req, res, next) => {
    try {
        const emailUser = await emailUserModel.getByEmail(req.body.email);
        // get investor, if investor have phone then send sms
        // if no phone in investor, then send email

        res.send({ success: true });
    } catch (err) {
        next(err);
    }
});

