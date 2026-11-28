import "server-only";
import { IntegrationRegistry } from "./core/registry";
import { InstagramAdapter } from "./instagram/adapter";
import { FacebookAdapter } from "./facebook/adapter";
import { WhatsAppAdapter } from "./whatsapp/adapter";

// Register default platform adapters
IntegrationRegistry.register(new InstagramAdapter());
IntegrationRegistry.register(new FacebookAdapter());
IntegrationRegistry.register(new WhatsAppAdapter());

export * from "./core/interfaces";
export * from "./core/registry";
export * from "./core/connection-service";
export * from "./core/credential-service";
export * from "./core/integration-errors";
export * from "./meta/oauth/state";
export * from "./meta/client/graph-client";
export * from "./instagram/adapter";
export * from "./facebook/adapter";
export * from "./whatsapp/adapter";
