import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FormikProps, useFormik } from 'formik';
import ReCAPTCHA from 'react-google-recaptcha';
import { useSelector } from 'react-redux';
import classnames from 'classnames';
import { Box } from '@mui/material';
import * as yup from 'yup';

import { RootState } from '@store/store';
import { WhitelistForProject } from '@common/interfaces';

import { Button, Loader, Input } from '@components';
import { LoggerService } from '@services';

import { WhitelistingService } from './services';
import { TaskData, WhitelistData } from './models';

import { InfoCard } from './components/info-card';
import { Task } from './components/social-task';

import st from './whitelisting.module.css';

interface FormFields {
  fullName: string;
  email: string;
  wallet: string;
  twitter: string;
  telegram: string;
  reCaptchaToken: string;
}

export const Whitelisting = () => {
  const navigate = useNavigate();
  const { projectLinkTitle } = useParams();

  const wallet = useSelector((state: RootState) => state.wallet);

  const [whitelistData, setWhitelistData] = useState<WhitelistData>();
  const [socialTasks, setSocialTasks] = useState<Array<TaskData>>();
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [tasksDone, setTasksDone] = useState<boolean>(false);

  const fetchData = () => {
    WhitelistingService.getSteps(projectLinkTitle)
      .then((data: WhitelistForProject) => {
        const list = WhitelistingService.restoreCompletedTask([...data.socialTasks]);

        setSocialTasks(list);
        delete data.socialTasks;
        setWhitelistData(data);
      })
      .catch((err: any) => {
        LoggerService.error('Data fetching error', err);
      });
  };

  const rememberCompletedTask = (list: Array<TaskData>): Array<number> => {
    return WhitelistingService.rememberCompletedTask([...list]);
  };

  const updateSocialTasks = (id: number) => {
    const updatedList = WhitelistingService.updateSocialTasks(id, [...socialTasks]);

    setSocialTasks(updatedList);
    return updatedList;
  };

  const onTaskCompleted = (id: number) => {
    const list = updateSocialTasks(id);

    const completedIds = rememberCompletedTask(list);

    setTasksDone(socialTasks.length === completedIds.length);
  };

  const validationSchema = yup.object().shape({
    fullName: yup.string().required('Required'),
    email: yup.string().email('The email address you\'ve entered is invalid').required('Required').matches(/^\S{1,64}@\S{1,255}$/, 'The email address you\'ve entered is invalid'),
    twitter: yup.string().required('Required'),
    telegram: yup.string().required('Required'),
    reCaptchaToken: yup.string().required('Required').nullable(),
    wallet: yup.string().required('Required'),
  });

  const formik: FormikProps<FormFields> = useFormik({
    initialValues: {
      fullName: '',
      email: '',
      wallet: wallet.address,
      twitter: '',
      telegram: '',
      reCaptchaToken: '',
    },
    validateOnBlur: true,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const data = { ...values, projectId: whitelistData.projectId };

      setSubmitting(true);
      const candidateStatus = await WhitelistingService.checkWhitelistCandidate(whitelistData.projectId, data.wallet);

      if (candidateStatus.isWalletWhitelisted) {
        formik.setFieldError('wallet', 'This wallet already applied to Project. You can only apply once');
        setSubmitting(false);
        return;
      }

      WhitelistingService.saveWhitelistCandidate(data)
        .then(() => {
          setSubmitted(true);
          setSubmitting(false);
        })
        .catch((e) => {
          LoggerService.error('Data fetching error', e);
          setSubmitting(false);
        });
    },
  });

  const goToDashboard = () => {
    navigate('/dashboard');
  };

  const onRecaptchaChange = (value: any) => {
    formik.setFieldValue('reCaptchaToken', value);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      {submitted &&
        <InfoCard
          title="Application submitted!"
          subTitle1="You can track the status of your application"
          subTitle2="on Dashboard and on our social media."
          actionName="Go to Dashboard"
          onAction={goToDashboard}
        />
      }
      { !whitelistData && <Loader /> }
      { whitelistData && !submitted &&
        <div className={ classnames(st.wrap, 'c-wrap') }>
          <Box
            mt={7.5}
            component="h2"
            className="c-font-48-51 c-sm-font-36-42"
          >
            {whitelistData.projectName} whitelist
          </Box>
          <Box
            component="p"
            className="c-font-20-28"
          >
            {whitelistData.projectInfo}
          </Box>
          <Box
            mt={7.5}
            component="h4"
            className="c-font-32-42"
          >
            Basic information
          </Box>
          <Box
            component="p"
            className="c-font-16-22 c-text-gray"
          >
            {whitelistData.basicInfo}
          </Box>

          <form onSubmit={formik.handleSubmit}>
            <Box className="c-flex-between">
              <label className={ st['label-wrap'] }>
                <Box
                  mt={3.25}
                  mb={0.75}
                  className={ classnames( st.label, 'c-font-14-20' ) }
                >
                  FULL NAME
                </Box>
                <Input
                  className="c-full-width"
                  placeholder="Your name"
                  id="fullName"
                  name="fullName"
                  value={formik.values.fullName}
                  onChange={formik.handleChange}
                  error={formik.touched.fullName && Boolean(formik.errors.fullName)}
                  helperText={formik.touched.fullName && formik.errors.fullName}
                />
              </label>
              <label className={ st['label-wrap'] }>
                <Box
                  mt={3.25}
                  mb={0.75}
                  className={ classnames( st.label, 'c-font-14-20' ) }
                >
                  EMAIL ADDRESS
                </Box>
                <Input
                  className="c-full-width"
                  placeholder="Email address"
                  id="email"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                />
              </label>
            </Box>
            <label className="c-full-width">
              <Box
                mt={3.25}
                mb={0.75}
                className={ classnames( st.label, 'c-font-14-20' ) }
              >
                WALLET ACCOUNT
              </Box>
              <Input
                className="c-full-width"
                placeholder="Wallet address"
                id="wallet"
                name="wallet"
                value={formik.values.wallet}
                onChange={formik.handleChange}
                error={formik.touched.wallet && Boolean(formik.errors.wallet)}
                helperText={formik.touched.wallet && formik.errors.wallet}
              />
            </label>
            <Box className="c-flex-between">
              <label className={ st['label-wrap'] }>
                <Box
                  mt={3.25}
                  mb={0.75}
                  className={ classnames( st.label, 'c-font-14-20' ) }
                >
                  TWITTER USERNAME
                </Box>
                <Input
                  className="c-full-width"
                  placeholder="@account"
                  id="twitter"
                  name="twitter"
                  value={formik.values.twitter}
                  onChange={formik.handleChange}
                  error={formik.touched.twitter && Boolean(formik.errors.twitter)}
                  helperText={formik.touched.twitter && formik.errors.twitter}
                />
              </label>
              <label className={ st['label-wrap'] }>
                <Box
                  mt={3.25}
                  mb={0.75}
                  className={ classnames( st.label, 'c-font-14-20' ) }
                >
                  TELEGRAM USERNAME
                </Box>
                <Input
                  className="c-full-width"
                  placeholder="@account"
                  id="telegram"
                  name="telegram"
                  value={formik.values.telegram}
                  onChange={formik.handleChange}
                  error={formik.touched.telegram && Boolean(formik.errors.telegram)}
                  helperText={formik.touched.telegram && formik.errors.telegram}
                />
              </label>
            </Box>

            <Box
              mt={7.5}
              component="h4"
              className="c-font-32-42"
            >
              Social media
            </Box>
            <Box
              component="p"
              className="c-font-16-22 c-text-gray"
            >
              Please complete the social tasks below. They&#39;re provide increased chances of getting whitelisted.
            </Box>

            <Box mt={3}>
              {socialTasks.map((task) =>
                <Task key={task.id} task={task} onCompleted={onTaskCompleted} />,
              )}
            </Box>

            <Box mt={3.5} className="c-flex-center">
              <div>
                { process.env.REACT_APP_RECAPTCHA_CHECKBOX_PUBLIC && (
                  <ReCAPTCHA
                    sitekey={ process.env.REACT_APP_RECAPTCHA_CHECKBOX_PUBLIC }
                    onChange={ onRecaptchaChange }
                  />
                ) }

                { formik.touched.reCaptchaToken && Boolean(formik.errors.reCaptchaToken) &&
                  <Box className="c-text-error">
                    {formik.errors.reCaptchaToken}
                  </Box>
                }
              </div>
            </Box>

            <Box mt={3.5} className="c-flex-center">
              <Button
                className={ st.button }
                loading={ submitting }
                type='primary'
                size="small"
                disabled={ !formik.isValid || !tasksDone }
              >
                Submit Application
              </Button>
            </Box>
          </form>

          <Box mt={2} className="c-text-center">
            <div>By submitting this form, you agree to the</div>
            <Link to="/terms-and-condition" className={ st.link }>Terms of Service</Link>
            &nbsp;and&nbsp;
            <Link to="/privacy-policy" className={ st.link }>Privacy Policy</Link>
          </Box>
        </div>
      }
    </>
  );
};
