// import request from 'supertest';
// import { dbConnection } from '../testDb';
// import { admin } from '../../src/admin/app';
// import { loyaltyProjectModel } from '../../src/db/models';

// const loginCredentials = {
//   login: process.env.ADMIN_LOGIN,
//   password: process.env.ADMIN_PASSWORD,
// };

// describe('/admin/partner-project/ Endpoint Tests', () => {
//   let bearerToken;
//   beforeAll(async () => {
//     await dbConnection();

//     const loginResponse = await request(admin).post('/login').send(loginCredentials).set('Accept', 'application/json');

//     bearerToken = loginResponse['_body'].token;
//     console.log('bearerToken', bearerToken);
//   });

//   it('POST loaylty project', async () => {
//     const response = await request(admin)
//       .post(`/admin/loyalty-project`)
//       .send({
//         projectName: 'Goblins Run',
//         title: 'Goblins-Run-4',
//         previewImage: 'dsdsadsa',
//         partnerLinkTitle: 'dsadsa',
//         linkTitle: 'goblins-run-dsa-4',
//         description:
//           'Goblins Run is an NFT project offering 10,000 unique goblin characters and digital comic books, with proof of ownership stored on the Ethereum blockchain.',
//         socialDescription: 'dsadsa',
//         startAt: '2023-05-12T16:00:00.000Z',
//         endAt: '2023-06-11T16:00:00.000Z',
//         tokensAmount: 0,
//         partnerIds: [50],
//       })
//       .set('Authorization', `Bearer ${bearerToken}`);

//     expect(response.body).toHaveProperty('id');
//     expect(response.status).toBe(200);
//   });

//   it('GET loyalty project admin', async () => {
//     const loyaltyProjects = await loyaltyProjectModel.getAll();

//     const response = await request(admin)
//       .get(`/admin/loyalty-project/${loyaltyProjects[0].id}`)
//       .set('Authorization', `Bearer ${bearerToken}`);

//     expect(response.status).toBe(200);

//     expect(response.body).toHaveProperty('linkTitle');
//     expect(response.body).toHaveProperty('title');
//     expect(response.body).toHaveProperty('projectName');
//     expect(response.body).toHaveProperty('backgroundImage');
//     expect(response.body).toHaveProperty('previewImage');
//     expect(response.body).toHaveProperty('description');
//     expect(response.body).toHaveProperty('socialDescription');
//     expect(response.body).toHaveProperty('sortOrder');
//   });

//   it('PUT loyalty project admin', async () => {
//     const loyaltyProjects = await loyaltyProjectModel.getAll();

//     const response = await request(admin)
//       .put(`/admin/loyalty-project/${loyaltyProjects[0].id}`)
//       .send({
//         minTokenAmount: 200,
//         projectType: 'luckyDraw',
//         threshold: 30,
//         eligibleUsersCount: 3,
//       })
//       .set('Authorization', `Bearer ${bearerToken}`);

//     expect(response.status).toBe(200);

//     expect(response.body).toHaveProperty('success');
//     expect(response.body).toHaveProperty('message');
//     expect(response.body.success).toBe(true);
//   });
// });
