import { describe, expect, it, vi } from 'vitest';
import { closeStreamableSession } from './streamable-session-registry.js';

describe('closeStreamableSession', () => {
  it('removes the session and closes its server', () => {
    const transports = new Map([['session-1', {}]]);
    const close = vi.fn();
    const servers = new Map([['session-1', { close }]]);

    closeStreamableSession('session-1', transports, servers);

    expect(transports.has('session-1')).toBe(false);
    expect(servers.has('session-1')).toBe(false);
    expect(close).toHaveBeenCalledOnce();
  });

  it('does not recursively close a server when close invokes cleanup again', () => {
    const transports = new Map([['session-1', {}]]);
    const servers = new Map<string, { close(): void }>();
    const close = vi.fn(() => closeStreamableSession('session-1', transports, servers));
    servers.set('session-1', { close });

    closeStreamableSession('session-1', transports, servers);

    expect(close).toHaveBeenCalledOnce();
    expect(transports.size).toBe(0);
    expect(servers.size).toBe(0);
  });

  it('does nothing for an unknown session', () => {
    const transports = new Map<string, object>();
    const servers = new Map<string, { close(): void }>();

    closeStreamableSession('missing', transports, servers);

    expect(transports.size).toBe(0);
    expect(servers.size).toBe(0);
  });
});
