import type { IcsTimezone } from "@/types";

export const fictiveTimezone: IcsTimezone = {
  id: { value: "Fictive/Timezone" },
  props: [
    {
      type: "DAYLIGHT",
      start: new Date(1997, 3, 30, 2),
      name: "(DST)",
      offsetFrom: { value: "+0100" },
      offsetTo: { value: "+0200" },
    },
    {
      type: "STANDARD",
      start: new Date(1997, 10, 26, 3),
      name: "(DST)",
      offsetFrom: { value: "+0200" },
      offsetTo: { value: "+0100" },
    },
  ],
};
