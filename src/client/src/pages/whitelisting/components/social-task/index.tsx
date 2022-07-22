import React from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';

import { Button, Icon } from '@components';
import { TaskData } from '../../models';

import st from './task.module.css';

type Props = {
  task: TaskData
  onCompleted?: (id: number) => void
}

export const Task = ({
  task,
  onCompleted,
}: Props) => {
  const { id, socialMedia, taskTitle, taskDescription, actionTitle, actionLink, isCompleted }: TaskData = task;

  const handleCompleted = (id: number) => {
    onCompleted(id);
  };

  return (
    <Box
      className={ classnames(st.container, 'c-flex-items-center') }
      pt={ 2 }
      pb={ 2 }
    >
      <div className={ st.header }>
        <Icon name={`st-${socialMedia}`} size="60" />

        <Box
          className="c-flex-grow"
          ml={ 2 }
          mt={ 1 }
        >
          <p className="c-font-16-22 c-font-color">{ taskTitle }</p>

          <p className="c-font-16-22 c-font-color-2">{ taskDescription }</p>
        </Box>
      </div>

      <Box
        className={ st.footer }
        mt={ { xs: 2, sm: 0 } }
      >
        <Button
          className={ st.button }
          style={ isCompleted ? 'checked' : 'w-primary' }
          href={ actionLink }
          target="_blank"
          size="small"
        >
          { actionTitle }
        </Button>

        <Box
          className={ st.button }
          ml={ 1 }
        >
          <Button
            className={ st.button1 }
            style={ isCompleted ? 'checked' : 'secondary' }
            size="small"
            onClick={() => {
              if(!isCompleted) {
                handleCompleted(id);
              }
            } }
          >
            { isCompleted ? (
              <Icon
                name="check-mark"
                width="16"
                height="12"
              />
            ) : (
              'I did this'
            ) }
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
