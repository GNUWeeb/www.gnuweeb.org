import type { GitHubOrgsAPIResponseType } from "../app.d.ts";

export const getOrgMembers = async (): Promise<GitHubOrgsAPIResponseType[]> => {
  const response = await fetch("https://api.github.com/orgs/gnuweeb/members");
  const data: GitHubOrgsAPIResponseType[] = await response.json();

  data.sort((left: GitHubOrgsAPIResponseType, right: GitHubOrgsAPIResponseType) => {
    const usernameA = left.login.toLowerCase();
    const usernameB = right.login.toLowerCase();
    if (usernameA < usernameB) return -1;
    if (usernameA > usernameB) return 1;
    return 0;
  });

  return data;
};

const hashCode = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    const character = name.charCodeAt(i);
    hash = (hash << 5) - hash + character;
  }
  return Math.abs(hash);
};

export const getFixedRandomColor = (name: string) => {
  const colorData: Record<string, string> = {
    red: "text-red-400 border-red-400",
    yellow: "text-yellow-400 border-yellow-400",
    blue: "text-blue-400 border-blue-400",
    sky: "text-sky-400 border-sky-400",
    purple: "text-purple-400 border-purple-400",
    orange: "text-orange-400 border-orange-400",
    amber: "text-amber-400 border-amber-400",
    lime: "text-lime-400 border-lime-400",
    green: "text-green-400 border-green-400",
    emerald: "text-emerald-400 border-emerald-400",
    teal: "text-teal-400 border-teal-400",
    cyan: "text-cyan-400 border-cyan-400",
    indigo: "text-indigo-400 border-indigo-400",
    violet: "text-violet-400 border-violet-400",
    fuchsia: "text-fuchsia-400 border-fuchsia-400",
    pink: "text-pink-400 border-pink-400",
    rose: "text-rose-400 border-rose-400"
  };
  const colorNames = Object.keys(colorData);
  return colorData[colorNames[hashCode(name) % colorNames.length]].split(" ");
};

export const dateFormat = (date: string, amPm: boolean = false): string => {
  const ts = new Date(date);
  const today = new Date().getTimezoneOffset();
  const visitorDate = ts.getTimezoneOffset();
  const calc = Math.abs(today - visitorDate) / 60;

  const visitorTime = new Date(ts.getTime() + calc * 60 * 60 * 1000);
  const localeTime = visitorTime.toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: amPm,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });

  return localeTime;
};
