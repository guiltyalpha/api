import React from 'react';
import { Box } from '@mui/material';
import classnames from 'classnames';

import { Button, Icon, Link } from '@components';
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
    <Box className={ classnames(st.container, 'c-flex-items-center') } pt={2} pb={2}>
      <Icon name={`st-${socialMedia}`} size="60" />
      <Box className="c-flex-grow" ml={2} mt={1}>
        <div className="c-font-16-22">{taskTitle}</div>
        <div className="c-font-16-22 c-text-gray">{taskDescription}</div>
      </Box>
      <Link
        href={ actionLink }
        target="_blank"
        rel="noreferrer"
        underline="none"
      >
        <Button
          className={ st.button }
          type={ isCompleted ? 'secondary' : 'primary' }
          variant={ isCompleted ? 'outlined' : 'contained' }
          size="small"
        >
          {actionTitle}
        </Button>
      </Link>
      <Box ml={1}>
        <Button
          className={ st.button }
          type={ isCompleted ? 'secondary' : 'primary' }
          variant={ isCompleted ? 'outlined' : 'contained' }
          size="small"
          onClick={() => handleCompleted(id)}
        >
          <>
            { isCompleted &&
              <Box>
                <Icon
                  name="check-mark"
                  width="16"
                  height="12"
                />
              </Box> }
            { !isCompleted && 'I did this' }
          </>
        </Button>
      </Box>
    </Box>
  );
};
