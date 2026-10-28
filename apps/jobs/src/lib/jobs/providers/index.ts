import type { JobProviderAdapter } from "../types";
import { ArbeitnowAdapter } from "./ArbeitnowAdapter";
import { RemoteOkAdapter } from "./RemoteOkAdapter";
import { CorporateMncAdapter } from "./CorporateMncAdapter";

export function getRegisteredJobAdapters(): JobProviderAdapter[] {
  return [
    new CorporateMncAdapter(),
    new ArbeitnowAdapter(),
    new RemoteOkAdapter(),
  ];
}

export { ArbeitnowAdapter, RemoteOkAdapter, CorporateMncAdapter };
