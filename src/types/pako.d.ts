// Type declarations for pako
declare module 'pako' {
  export function deflate(data: any, options?: any): Uint8Array;
  export function inflate(data: any, options?: any): Uint8Array;
  export function gzip(data: any, options?: any): Uint8Array;
  export function ungzip(data: any, options?: any): Uint8Array;
}
