import { networkInterfaces } from 'os';

export interface NetworkInfo {
  ip: string;
  port: number;
  url: string;
}

/**
 * Get the local IP address of the machine
 * Prioritizes non-internal IPv4 addresses
 */
export const getLocalIP = (): string => {
  const nets = networkInterfaces();
  
  for (const name of Object.keys(nets)) {
    const interfaces = nets[name];
    if (!interfaces) continue;
    
    for (const iface of interfaces) {
      // Skip internal and non-IPv4 addresses
      if (iface.internal || iface.family !== 'IPv4') continue;
      
      // Skip Docker, VirtualBox, etc.
      if (name.toLowerCase().includes('docker') ||
          name.toLowerCase().includes('vbox') ||
          name.toLowerCase().includes('vmware')) {
        continue;
      }
      
      return iface.address;
    }
  }
  
  // Fallback to localhost
  return '127.0.0.1';
};

/**
 * Get full network info including URL
 */
export const getNetworkInfo = (port: number): NetworkInfo => {
  const ip = getLocalIP();
  return {
    ip,
    port,
    url: `http://${ip}:${port}`,
  };
};

