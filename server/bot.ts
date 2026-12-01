const AUTOMATED =
  /bot|crawl|spider|headless|lighthouse|playwright|curl|wget|python/i;

export const isAutomated = (headers: Headers) => {
  const agent = headers.get("user-agent");
  return !agent || AUTOMATED.test(agent);
};
