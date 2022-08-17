import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import classnames from 'classnames';
import { Box } from '@mui/material';

import { GetEvent } from '@common/interfaces';

import { LoggerService } from '@services';
import { Loader } from '@components';

import { Header } from './components/header';
import { Footer } from './components/footer';

import { LoyaltyService } from './services';

import st from './loyalty-event.module.css';

export const Loyalty = () => {
  const componentMounted = useRef(true);
  const navigate = useNavigate();

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [eventData, setEventData] = useState<GetEvent>(null);

  const getLoyaltyEventData = async () => {
    setIsLoaded(false);

    try {
      const eventData = await LoyaltyService.getLoyaltyEvent();
      if(!eventData.description) {
        navigate("/404");
      }

      if (componentMounted.current) {
        setEventData(eventData);
      }
    } catch (error: any) {
      LoggerService.error('Error during event response', error);
      navigate("/404");
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    getLoyaltyEventData();

    return () => {
      componentMounted.current = false;
    }
  }, []);

  return !isLoaded ? (
    <Loader />
  ) : (
    <>
      <Box
        className={ classnames(st.container) }
        sx={ { flexDirection: 'column' } }
        mt={ 5 }
      >
        { eventData && (
          <>
            <div className="c-wrap-2">
              <Header eventData={ eventData }/>
            </div>

            <Box
              className="c-wrap-2"
              mt={ { xs: 2 } }
              >
              <Footer eventData={ eventData }/>
            </Box>
          </>
        ) }
      </Box>
    </>
  );
};
