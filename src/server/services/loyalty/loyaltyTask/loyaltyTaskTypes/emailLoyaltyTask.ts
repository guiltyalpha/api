export const isEmailLoyaltyTask = async (body: any) => {
  const status =
    !!body.email && /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/.test(body.email);

  const json = {
    email: body.email,
  };

  return {
    status,
    json,
  };
};
