import { z } from "zod";

export const VALID_STEPS = [1, 2, 5, 10] as const;
export type ValidStep = (typeof VALID_STEPS)[number];

export const singleBPIDistributionParamsSchema = z.object({
  step: z
    .coerce.number()
    .refine(
      (v): v is ValidStep => (VALID_STEPS as readonly number[]).includes(v),
    )
    .catch(10)
    .default(10),
  /** 指定すると、各区間にこの BPI 以上の曲数（atLeastCount）を足す */
  atLeast: z.coerce.number().optional().catch(undefined),
});
