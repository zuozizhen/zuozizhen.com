import { OpenPanel } from "@openpanel/web";

export const op = new OpenPanel({
  apiUrl: "https://openpanel.zuozizhen.com/api",
  clientId: "bf9972a2-f40f-4342-a84f-7e258fef3ded",
  trackScreenViews: true,
  trackOutgoingLinks: true,
  trackAttributes: true,
});
