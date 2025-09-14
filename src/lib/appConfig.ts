const requiredEnv = (name: string): string => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
};

export const ANALYTICS_BASE_URL = requiredEnv("ANALYTICS_BASE_URL");
// TODO: gather other config like constants
