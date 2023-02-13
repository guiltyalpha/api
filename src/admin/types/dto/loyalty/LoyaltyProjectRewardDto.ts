export class Token {
  id!: number;
  amount!: number;
}

export class Reward {
  startPlace!: number;
  endPlace!: number;
  tokens!: Token[];
  whiteList?: number | undefined;
}

export class CreateOrReplaceRewards {
  rules!: Reward[];
}
