import type { Request } from 'express';
import type { Prisma } from '@prisma/client';

/** Read a single string query param, ignoring repeated/array values. */
export function queryString(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === 'string' ? value : undefined;
}

/** Read a single route param as a string. */
export function routeParam(req: Request, key: string): string {
  const value = req.params[key];
  return Array.isArray(value) ? (value[0] ?? '') : String(value ?? '');
}

/** Coerce arbitrary JSON-ish data to Prisma's Json input type. */
export function jsonValue(data: unknown): Prisma.InputJsonValue {
  return data as Prisma.InputJsonValue;
}

