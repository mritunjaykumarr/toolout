export interface DomainLookupResult {
  domain: string;
  registrar: string;
  registrationDate: string | null;
  expiryDate: string | null;
  updatedDate: string | null;
  nameservers: string[];
  status: string[];
  cached?: boolean;
}

export class DomainLookupError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = 'DomainLookupError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

// 1-Hour in-memory cache with timestamp
interface CacheEntry {
  data: DomainLookupResult;
  timestamp: number;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const domainCache = new Map<string, CacheEntry>();

function cleanupExpiredCache() {
  const now = Date.now();
  for (const [key, entry] of domainCache.entries()) {
    if (now - entry.timestamp > CACHE_TTL_MS) {
      domainCache.delete(key);
    }
  }
}

export function sanitizeAndValidateDomain(input: unknown): string {
  if (typeof input !== 'string') {
    throw new DomainLookupError('Domain name must be a string.', 400, 'INVALID_DOMAIN');
  }

  let domain = input.trim().toLowerCase();
  domain = domain.replace(/^https?:\/\//i, '');
  domain = domain.split(/[/?#]/)[0];
  domain = domain.split(':')[0];
  domain = domain.replace(/^\.+|\.+$/g, '');

  if (domain.startsWith('www.')) {
    domain = domain.substring(4);
  }

  if (!domain || domain.length > 253) {
    throw new DomainLookupError('Invalid domain length.', 400, 'INVALID_DOMAIN');
  }

  const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9]{2,59})$/i;

  if (!domainRegex.test(domain)) {
    throw new DomainLookupError(
      `"${input}" is not a valid domain format. Example: example.com`,
      400,
      'INVALID_DOMAIN'
    );
  }

  return domain;
}

function extractRegistrarFromEntities(entities: any[] = []): string {
  if (!Array.isArray(entities)) return 'Unknown Registrar';

  const registrarEntity = entities.find((e: any) =>
    Array.isArray(e?.roles) && (e.roles.includes('registrar') || e.roles.includes('sponsor'))
  ) || entities[0];

  if (!registrarEntity) return 'Unknown Registrar';

  if (Array.isArray(registrarEntity.vcardArray) && Array.isArray(registrarEntity.vcardArray[1])) {
    const vcardProps = registrarEntity.vcardArray[1];
    const fnProp = vcardProps.find((prop: any) => Array.isArray(prop) && prop[0] === 'fn');
    if (fnProp && typeof fnProp[3] === 'string' && fnProp[3].trim()) {
      return fnProp[3].trim();
    }
  }

  if (registrarEntity.name && typeof registrarEntity.name === 'string') {
    return registrarEntity.name.trim();
  }

  if (registrarEntity.handle && typeof registrarEntity.handle === 'string') {
    return registrarEntity.handle.trim();
  }

  if (Array.isArray(registrarEntity.publicIds) && registrarEntity.publicIds[0]?.identifier) {
    return `IANA ID ${registrarEntity.publicIds[0].identifier}`;
  }

  return 'Unknown Registrar';
}

function extractDatesFromEvents(events: any[] = []): {
  registrationDate: string | null;
  expiryDate: string | null;
  updatedDate: string | null;
} {
  let registrationDate: string | null = null;
  let expiryDate: string | null = null;
  let updatedDate: string | null = null;

  if (Array.isArray(events)) {
    for (const ev of events) {
      const action = (ev?.eventAction || '').toLowerCase();
      const date = ev?.eventDate || null;
      if (!date) continue;

      if (action.includes('registration') || action.includes('create') || action === 'registered') {
        if (!registrationDate) registrationDate = date;
      } else if (action.includes('expiration') || action.includes('expire') || action === 'expired') {
        if (!expiryDate) expiryDate = date;
      } else if (action.includes('last changed') || action.includes('update') || action === 'last update') {
        if (!updatedDate) updatedDate = date;
      }
    }
  }

  return { registrationDate, expiryDate, updatedDate };
}

function extractNameservers(nameservers: any[] = []): string[] {
  if (!Array.isArray(nameservers)) return [];
  const nsList: string[] = [];

  for (const ns of nameservers) {
    if (typeof ns === 'string' && ns.trim()) {
      nsList.push(ns.trim().toLowerCase());
    } else if (ns && typeof ns.ldhName === 'string' && ns.ldhName.trim()) {
      nsList.push(ns.ldhName.trim().toLowerCase());
    } else if (ns && typeof ns.unicodeName === 'string' && ns.unicodeName.trim()) {
      nsList.push(ns.unicodeName.trim().toLowerCase());
    }
  }

  return Array.from(new Set(nsList));
}

function extractStatus(status: any): string[] {
  if (Array.isArray(status)) {
    return status.map(s => String(s).trim()).filter(Boolean);
  }
  if (typeof status === 'string' && status.trim()) {
    return [status.trim()];
  }
  return ['active'];
}

async function fetchFromRDAP(domain: string): Promise<DomainLookupResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const primaryUrl = `https://rdap.org/domain/${encodeURIComponent(domain)}`;
    let res: Response;
    try {
      res = await fetch(primaryUrl, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/rdap+json, application/json',
          'User-Agent': 'ToolOut-DomainChecker/1.0'
        },
        redirect: 'follow'
      });
    } catch {
      const tld = domain.split('.').pop() || '';
      const fallbackUrl = (tld === 'com' || tld === 'net')
        ? `https://rdap.verisign.com/${tld}/v1/domain/${encodeURIComponent(domain)}`
        : `https://rdap.publicinterestregistry.org/rdap/domain/${encodeURIComponent(domain)}`;

      res = await fetch(fallbackUrl, {
        signal: controller.signal,
        headers: { 'Accept': 'application/rdap+json, application/json' },
        redirect: 'follow'
      });
    }

    clearTimeout(timeoutId);

    if (res.status === 404) {
      throw new DomainLookupError(`Domain "${domain}" is not registered or not found in registry.`, 404, 'DOMAIN_NOT_FOUND');
    }

    if (!res.ok) {
      throw new DomainLookupError(`Upstream RDAP server returned status ${res.status}`, 502, 'UPSTREAM_ERROR');
    }

    const rdapData = (await res.json()) as any;
    const registrar = extractRegistrarFromEntities(rdapData?.entities);
    const { registrationDate, expiryDate, updatedDate } = extractDatesFromEvents(rdapData?.events);
    const nameservers = extractNameservers(rdapData?.nameservers);
    const status = extractStatus(rdapData?.status);

    return {
      domain,
      registrar,
      registrationDate,
      expiryDate,
      updatedDate,
      nameservers,
      status
    };
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new DomainLookupError('RDAP lookup request timed out from upstream registry.', 504, 'UPSTREAM_TIMEOUT');
    }
    if (err instanceof DomainLookupError) {
      throw err;
    }
    throw new DomainLookupError(err.message || 'Failed to query upstream RDAP server.', 502, 'UPSTREAM_ERROR');
  }
}

export async function lookupDomain(rawDomain: unknown): Promise<DomainLookupResult> {
  const cleanDomain = sanitizeAndValidateDomain(rawDomain);

  cleanupExpiredCache();
  const cached = domainCache.get(cleanDomain);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return {
      ...cached.data,
      cached: true
    };
  }

  const result = await fetchFromRDAP(cleanDomain);

  domainCache.set(cleanDomain, {
    data: result,
    timestamp: Date.now()
  });

  return {
    ...result,
    cached: false
  };
}
