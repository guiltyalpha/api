interface PartnerAssetInterface {
  priorityNumber?: number;
  status?: boolean;
}

export const createPartner = (partnerData?: PartnerAssetInterface) => {
  const base = {
    title: 'testPrtnerTitle',
    description: 'testPrtnerDescription',
    image: 'random.png',
    link: 'randomLink',
    status: false,
    priorityNumber: 1,
  };
  return {
    ...base,
    ...partnerData,
  };
};

export const updatePartner = {
  title: 'updateTestPrtnerTitle',
  description: 'updateTestPrtnerDescription',
  image: 'updateRandom.png',
  link: 'updateRandomLink',
  status: true,
};

export const failedCreatePartner = {
  link: 2,
  status: NaN,
  priorityNumber: 0,
};
