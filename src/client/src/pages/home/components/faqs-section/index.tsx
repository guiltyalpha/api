import React from "react";
import { Box } from '@mui/material';

import { IAccordionItem } from '@models';
import { Accordions } from '@components';

export const FAQsSection = () => {
  const faqs: IAccordionItem[] = [
    {
      id: 1,
      title: 'How to participate in a sale?',
      text: 'If you would like to participate in a particular sale, you should first connect a wallet. Make sure you chose the right network in your wallet. Then put a number of tokens of NFTs you would like to purchase in a respective field, approve a cryptocurrency in which you would like to participate by clicking on “Approve” button, and finally click on “Buy” button, which will appear instead of “Approve” button.',
    },
    {
      id: 2,
      title: 'Which wallet should I use for the participation in a sale?',
      text: 'At the moment, you can use only Metamask extension in your Google Chrome browser.',
    },
    {
      id: 3,
      title: 'Why I can not make a transaction?',
      text: 'Make sure you have sufficient balance of the cryptocurrency, which is used for the sale as well as native currency of the blockchain you are using, for example BNB or ETH.',
    },
    {
      id: 4,
      title: 'Which projects does AlphaGuilty launch?',
      text: 'We launch all kinds of assets, starting from regular utility tokens to multi-level NFTs.',
    },
    {
      id: 5,
      title: 'Who is your team and what is their background?',
      text: 'Despite being a startup, we have a pretty big team comparatively. Our CEO, Mykhailo, comes from asset management in the traditional capital market with experience as portfolio manager and analyst. Nazar, CTO, is an experienced data scientist and software engineer. Jorge, CCO, is a professional in marketing management and finance with 10 years of experience. AlphaGuilty has a professional team of programmers and community managers to ensure the effectiveness of every single business branch.',
    },
  ];

  return (
    <Box
      className="c-wrap"
      component="section"
      mt={ { xs: 5, sm: 7.5 } }
    >
      <Box
        component="h3"
        className='c-font-20-24 c-sm-font-32-38 c-fw-500 c-font-color'
        mb={ 2 }
      >Frequently asked questions</Box>

      <Accordions items={ faqs } />
    </Box>
  );
};
