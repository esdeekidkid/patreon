/**
 * Converts a hex string (e.g., "DEADBEEF" or "DE AD BE EF") to a Uint8Array.
 */
export function hexToBytes(hex: string): Uint8Array {
  const cleanHex = hex.replace(/[\s\t\r\n]/g, ""); // Remove whitespace
  if (cleanHex.length % 2 !== 0) {
    throw new Error(`Invalid hex string length: ${cleanHex}`);
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.substring(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Searches for a byte pattern within a larger buffer.
 * Returns the index of the first match, or -1 if not found.
 */
export function findSignature(buffer: Uint8Array, signature: Uint8Array): number {
  if (signature.length === 0) return -1;
  
  // Naive search - could be optimized with Boyer-Moore if needed for huge files
  // but adequate for typical binary patching scenarios in JS.
  for (let i = 0; i <= buffer.length - signature.length; i++) {
    let found = true;
    for (let j = 0; j < signature.length; j++) {
      if (buffer[i + j] !== signature[j]) {
        found = false;
        break;
      }
    }
    if (found) return i;
  }
  return -1;
}

/**
 * Patches bytes into a buffer at a specific offset.
 */
export function patchBytes(buffer: Uint8Array, replacement: Uint8Array, offset: number) {
  if (offset + replacement.length > buffer.length) {
    throw new Error("Patch exceeds buffer bounds");
  }
  buffer.set(replacement, offset);
}
