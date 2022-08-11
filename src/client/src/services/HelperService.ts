import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';
import { GetProjects } from '@common/interfaces';
import { Network, GroupedProjects } from '@models';
import { LoggerService } from '@services';

export class HelperService {
  public static WALLET_CONNECTION_KEY = 'isConnected';

  public static isSmallBP: () => any = () => {
    return useMediaQuery.bind(this, useTheme().breakpoints.down('sm'));
  };

  public static addNumberSeparator(data: number | string | null, maximumFractionDigits = 6): string | null {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;

    return n.toLocaleString('en-US', { maximumFractionDigits });
  }

  public static roundDown(data: number | string | null, maximumFractionDigits = 2): number | null {
    if (data == null) return null;

    const n = typeof data === 'string' ? parseFloat(data) : data;
    const index = Math.pow(10, maximumFractionDigits);

    return Math.floor(n * index) / index;
  }

  public static parseMd(text: string) {
    try {
      return JSON.parse(text);
    } catch (e) {
      return text;
    }
  }

  public static sortProjects(projects: GroupedProjects): GroupedProjects {
    const { liveProjects, previousProjects, upcomingProjects } = projects;

    liveProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());
    upcomingProjects.sort((a, b) => {
      if (a.projectStartAt && b.projectStartAt) {
        return new Date(a.projectStartAt).getTime() - new Date(b.projectStartAt).getTime()
      }

      return 1;
    });
    previousProjects.sort((a, b) => new Date(b.projectStartAt).getTime() - new Date(a.projectStartAt).getTime());

    return {
      liveProjects,
      previousProjects,
      upcomingProjects,
    };
  }

  public static groupProjects(allProjects: GetProjects[], networks: Network[]): GroupedProjects {
    const liveProjects: GetProjects[] = [];
    const previousProjects: GetProjects[] = [];
    const upcomingProjects: GetProjects[] = [];

    allProjects.forEach((p) => {
      const network = networks.find(n => n.networkName === p.network);

      p.network = {
        icon: network?.icon,
        networkName: p.network,
      };

      if (p.status === 'Sale' || p.status === 'Live') {
        liveProjects.push(p as any);
      }

      if (p.status !== 'Ended' && p.status !== 'Sale') {
        upcomingProjects.push(p as any);
      }

      if (p.status === 'Ended') {
        previousProjects.push(p as any);
      }
    });

    return {
      liveProjects,
      previousProjects,
      upcomingProjects,
    };
  }

  public static setIntervalTimer(time: number, cb: any) {
    const intervalId = setInterval(() => cb(), time || 0);

    return intervalId;
  }

  public static clearIntervalTimer(intervalId: ReturnType<typeof setInterval>) {
    if (intervalId) {
      clearInterval(intervalId);
    }
  }

  public static hex_to_ascii(str: string): string {
    const hex  = str.toString();
    let text = '';

    for (let n = 0; n < hex.length; n += 2) {
      text += String.fromCharCode(parseInt(hex.substr(n, 2), 16));
    }
    return text;
  };
}
