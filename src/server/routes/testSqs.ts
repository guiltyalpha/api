import express from 'express';
// import AWS from 'aws-sdk';

export const testSqs = express.Router();

testSqs.post('/sqs', async (req, res, next) => {
  try {
    // const sqs = new AWS.SQS(req.body.config);
    // const messageObject = {
    //   QueueUrl: req.body.queue,
    //   MessageBody: JSON.stringify(req.body.messageBody),
    // };
    // sqs.sendMessage(messageObject, (err, data) => {
    //   if (err)
    //     return res.send({
    //       error: err,
    //     });
    //   res.send(data);
    // });
    res.send('ok');
  } catch (err) {
    console.log(JSON.stringify(err), 'error with sqs constructor');
    next(err);
  }
});
