import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import classnames from 'classnames';
import { Box } from '@mui/material';

import { GetEvent } from '@common/interfaces';

import { LoggerService } from '@services';
import { Loader } from '@components';

import { Header } from './components/header';
import { Footer } from './components/footer';

import st from './event.module.css';
import { EventService } from './services';

export const Event = () => {
  const componentMounted = useRef(true);
  const { eventLinkTitle } = useParams();
  const navigate = useNavigate();

  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [eventData, setEventData] = useState<GetEvent>(null);

  const getEventData = async (eventLinkTitle: string) => {
    setIsLoaded(false);

    try {
      const eventData = await EventService.getEvent(eventLinkTitle);
      if(eventData.link !== eventLinkTitle) {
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
    eventLinkTitle ? getEventData(eventLinkTitle) : navigate("/404");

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
