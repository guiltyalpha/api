import multer from 'multer';
import { constants } from '../config/constants';

export const fileUpload = multer({ limits: { fileSize: constants.maxImageSize } });
