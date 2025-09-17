export function encodeUvarint(n: number): Buffer {
  const out: number[] = [];
  let x = BigInt(n);
  while (x >= 0x80n) {
    out.push(Number((x & 0x7fn) | 0x80n));
    x >>= 7n;
  }
  out.push(Number(x));
  return Buffer.from(out);
}

export function decodeUvarint(buf: Buffer, offset = 0): {
  value: number
  bytes: number
} {
  let x = 0n, s = 0n;
  let i = offset;
  while (i < buf.length) {
    const b = BigInt(buf[i]);
    x |= (b & 0x7fn) << s;
    if ((b & 0x80n) === 0n) return {
      value: Number(x),
      bytes: i - offset + 1,
    };
    s += 7n;
    i++;
  }
  throw new Error("buffer ended before varint completed");
}
