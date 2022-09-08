import csvjson from 'csvjson';
import { uploadToS3 } from './s3';
import { getRepository, In } from 'typeorm';
import { PersonalData } from './../../db/entity/PersonalData';
import { PesonalDataIdsDto } from '../types/dto/GeneratePersonalDataDto';

export const generateReport = async (pesonalDataIds: PesonalDataIdsDto): Promise<object> => {
  try {
    const personalData = await getRepository(PersonalData).find({ where: { cookie_ag: In(pesonalDataIds.ids) } });
    if (personalData.length > 0) {
      const csvData = csvjson.toCSV(personalData, { headers: 'key' });
      await uploadToS3(csvData);
      return { status: 'Uploaded' };
    }
    const data = await getRepository(PersonalData).find({})
    return data 
   // return { status: 'No Personal Data' };
  } catch (err) {
    console.log(err);
    return { status: 'Upload Faild' };
  }
};
