import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, ValueTransformer } from 'typeorm';
import crypto from 'crypto';

import { getConfig } from '../../shared/config';

// export const emailTransformer: ValueTransformer = {
//   to: (v): string => {
//     const config = getConfig();

//     const iv = crypto.randomBytes(config.IV_LENGTH);
//     const cipher = crypto.createCipheriv(config.algorithm, Buffer.from(config.ENCRYPTION_KEY, 'base64'), iv);
//     let encrypted = cipher.update(v);
//     encrypted = Buffer.concat([encrypted, cipher.final()]);
//     return iv.toString('hex') + ':' + encrypted.toString('hex');
//   },
//   from: (v): string => {
//     const config = getConfig();

//     const textParts = v.split(':');
//     const iv = Buffer.from(textParts.shift(), 'hex');
//     const encryptedText = Buffer.from(textParts.join(':'), 'hex');
//     const decipher = crypto.createDecipheriv(config.algorithm, Buffer.from(config.ENCRYPTION_KEY, 'base64'), iv);
//     let decrypted = decipher.update(encryptedText);
//     decrypted = Buffer.concat([decrypted, decipher.final()]);
//     return decrypted.toString();
//   },
// };

export const emailTransformer: ValueTransformer = {
  to: (v): string => {
    return Buffer.from(v, 'utf8').toString('base64');
  },
  from: (v): string => {
    return Buffer.from(v, 'base64').toString('utf8');
  },
};

@Entity()
export class EmailSubscription {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    transformer: emailTransformer,
  })
  email!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
