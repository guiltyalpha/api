import useTheme from "@mui/material/styles/useTheme";
import useMediaQuery from "@mui/material/useMediaQuery";

export function isSmallBP(): boolean {
  return useMediaQuery(useTheme().breakpoints.down('sm'));
}
