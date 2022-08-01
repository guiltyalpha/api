import { GetProject } from "@common/interfaces";

const MAX_SOLD_OUT_PROGRESS_VALUE = 99.995;

export const getProgressStatus = (project: GetProject, fulfilled: number, hardCap: number): number => {
  const state = fulfilled / hardCap * 100;

  if (!project || !hardCap) return 0;

  return state > MAX_SOLD_OUT_PROGRESS_VALUE ? 100 : state;
}

export const hex_to_ascii = (str: string): string => {
  const hex  = str.toString();
  let text = '';

  for (let n = 0; n < hex.length; n += 2) {
    text += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
  }
  return text;
}
