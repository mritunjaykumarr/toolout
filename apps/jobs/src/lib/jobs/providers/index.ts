import type { JobProviderAdapter } from "../types";
import { ArbeitnowAdapter } from "./ArbeitnowAdapter";
import { RemoteOkAdapter } from "./RemoteOkAdapter";
import { CorporateMncAdapter } from "./CorporateMncAdapter";
import { RemotiveAdapter } from "./RemotiveAdapter";

export function getRegisteredJobAdapters(): JobProviderAdapter[] {
  return [
    new CorporateMncAdapter(),
    new ArbeitnowAdapter(),
    new RemoteOkAdapter(),
    new RemotiveAdapter(),
  ];
}

export { ArbeitnowAdapter, RemoteOkAdapter, CorporateMncAdapter, RemotiveAdapter };
