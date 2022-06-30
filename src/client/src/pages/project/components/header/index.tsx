import React, { useMemo } from 'react';
import { Box } from '@mui/material';

import { store } from '@store/store';
import { IProjectData } from '../../models';

import { Button, Link, SocialMedia, Status, Image } from '@components';

import st from '../../projects.module.css';

type Props = {
  projectData: IProjectData
  status: string
};

export const Header = ({
  projectData,
  status,
}: Props) => {
  const network = useMemo(() => {
    const networks = store.getState().wallet.networks;
    const network = networks.find(n => n.chainId === projectData.project.chainId);

    return network;
  }, [projectData]);

  return (
    <header className="c-font-color">
      <Box sx={ { display: 'flex', alignItems: 'center' } }>
        { status &&
          <Box
            mr={ 1.5 }
          >
            <Status status={ status } />
          </Box>
        }

        { network && (
          <Box className={ st.network }>
            <img src={ network.icon } alt={ network.networkName }/>
          </Box>
        ) }
      </Box>

      <Box mt={ 1.75 }>
        <h1 className="c-font-48-56">{ projectData.project?.projectName }</h1>
      </Box>

      <Box mt={ 2 }>
        <p className="c-font-20-28 c-sm-font-16-22">{ projectData.project?.shortDescription }</p>
      </Box>

      <Box mt={ 1.87 }>
        <SocialMedia
          size="20"
          align="left"
          web={ projectData.project?.media?.projectSite }
          instagram={ projectData.project?.media?.instagram }
          telegram={ projectData.project?.media?.telegram }
          discord={ projectData.project?.media?.discord }
          twitter={ projectData.project?.media?.twitter }
          facebook={ projectData.project?.media?.facebook }
          reddit={ projectData.project?.media?.reddit }
          github={ projectData.project?.media?.github }
          linkedin={ projectData.project?.media?.linkedin }
          youtube={ projectData.project?.media?.youtube }
          medium={ projectData.project?.media?.medium }
        />
      </Box>

      { projectData.project?.participateButton && (
        <Box mt={ 3 }>
          <Link
            href={ projectData.project.participateButton }
            target="_blank"
            rel="noreferrer"
            underline="none"
          >
            <Button type="secondary">Buy Now</Button>
          </Link>
        </Box>
      ) }

      { projectData.project?.backgroundImage && (
        <Box
          className={ st.image }
          mt={ 3 }
        >
          <Image src={ projectData.project?.backgroundImage } alt={ projectData.project?.projectName }/>
        </Box>
      ) }
    </header>
  );
};
