/* eslint-disable @typescript-eslint/no-explicit-any */

export function decodeBase64ToUint8Array(data: unknown): Uint8Array {
  // If it's already a Uint8Array, return as is
  if (data instanceof Uint8Array) {
    return data;
  }

  // If it's a string, assume it's base64 encoded
  if (typeof data === "string") {
    return new Uint8Array(Buffer.from(data, "base64"));
  }

  // If it's a Buffer, convert to Uint8Array
  if (Buffer.isBuffer(data)) {
    return new Uint8Array(data);
  }

  // If it's an array-like object, convert to Uint8Array
  if (data && typeof (data as any).length === "number") {
    return new Uint8Array(data as any);
  }

  // Default to empty array
  return new Uint8Array();
}

export function ensureUint8Array(data: unknown): Uint8Array {
  return decodeBase64ToUint8Array(data);
}
