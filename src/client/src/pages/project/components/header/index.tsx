import React, { useMemo } from 'react';
import { Box } from '@mui/material';

import { store } from '@store/store';
import { IProjectData } from '../../models';

import { Button, SocialMedia, Status, Image } from '@components';

import st from '../../projects.module.css';

type Props = {
  projectData: IProjectData
};

export const Header = ({
  projectData,
}: Props) => {
  const network = useMemo(() => {
    const networks = store.getState().wallet.networks;
    const network = networks.find(n => n.chainId === projectData.project.chainId);

    return network;
  }, [projectData]);

  return (
    <header className="c-font-color">
      <Box sx={ { display: 'flex', alignItems: 'center', flexWrap: 'wrap' } }>
        { projectData.project?.status &&
          <Box
            mr={ 1.5 }
            mb={ 1 }
          >
            <Status status={ projectData.project.status } />
          </Box>
        }

        { projectData.project?.isNFT != undefined &&
          <Box
            mr={ 1.5 }
            mb={ 1 }
          >
            <Status value={ projectData.project?.isNFT ? 'NFT SALE' : 'TOKEN SALE' } />
          </Box>
        }

        { network && (
          <Box
            className={ st.network }
            mb={ 1 }
          >
            <img src={ network.icon } alt={ network.networkName }/>
          </Box>
        ) }
      </Box>

      <Box mt={ { sm: .75 } }>
        <h1 className="c-font-32-38 c-sm-font-48-56">{ projectData.project?.projectName }</h1>
      </Box>

      <Box mt={ { xs: 1, sm: 1.75 } }>
        <p className="c-font-16-22 c-sm-font-20-24">{ projectData.project?.shortDescription }</p>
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
          <Button
            style="secondary"
            href={ projectData.project.participateButton }
            target="_blank"
          >
            Buy Now
          </Button>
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
