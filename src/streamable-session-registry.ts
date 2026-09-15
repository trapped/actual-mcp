interface ClosableMcpServer {
  close(): void;
}

/**
 * Remove a streamable HTTP session and close its server.
 *
 * The maps must be cleared before closing the server because closing it can
 * synchronously invoke the transport's close callback a second time.
 */
export function closeStreamableSession<TTransport>(
  sessionId: string,
  transports: Map<string, TTransport>,
  servers: Map<string, ClosableMcpServer>
): void {
  transports.delete(sessionId);

  const server = servers.get(sessionId);
  servers.delete(sessionId);
  server?.close();
}
