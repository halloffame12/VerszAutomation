import "server-only";
import type { PlatformAdapter, SupportedPlatform } from "./interfaces";

const adapters = new Map<SupportedPlatform, PlatformAdapter>();

export class IntegrationRegistry {
  static register(adapter: PlatformAdapter): void {
    adapters.set(adapter.platform, adapter);
  }

  static get(platform: SupportedPlatform): PlatformAdapter | undefined {
    return adapters.get(platform);
  }

  static getAll(): PlatformAdapter[] {
    return Array.from(adapters.values());
  }

  static has(platform: SupportedPlatform): boolean {
    return adapters.has(platform);
  }
}
