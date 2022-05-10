import * as React from 'react';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import { Icon } from '@shared/components';

const BootstrapDialog = styled(Dialog)(() => ({
  '& .MuiPaper-root': {
    margin: '20px',
    borderRadius: '0',
  },
  '& .MuiDialogContent-root': {
    padding: '47px',
  },
}));

export interface DialogHeader {
  onClose: () => void;
}

const BootstrapDialogTitle = styled((props: DialogHeader) => {
  const { onClose, ...other } = props;

  return (
    <header { ...other }>
      <Icon
        name="menu-close"
        size="28"
        onClick={ onClose }
      />
    </header>
  );
})(() => ({
  position: 'relative',
  '& svg': {
    position: 'absolute',
    top: '19px',
    right: '19px',
    cursor: 'pointer',
  },
}));

type Props = {
  isOpen: boolean
  children: React.ReactNode
  handleClose: () => void
}

export const Modal = ({ isOpen,
  children,
  handleClose }: Props) => {
  return (
    <BootstrapDialog
      onClose={ handleClose }
      open={ isOpen }
    >
      <BootstrapDialogTitle onClose={ handleClose }/>

      <DialogContent>
        { children }
      </DialogContent>
    </BootstrapDialog>
  );
};
