/**
 * flowengine AI — Plugin system.
 *
 * Plugins let the community extend flowengine with custom node types,
 * executors, and provider integrations. A plugin is a plain object with a
 * name and registration hooks.
 */

import type { NodeExecutor } from '../engine/index.js';
import type { NodeDefinition } from '../engine/nodes.js';

export interface PluginContext {
  /** Register a custom node definition for the Template Builder palette. */
  registerNode: (definition: NodeDefinition) => void;
  /** Register a runtime executor for a node type. */
  registerExecutor: (executor: NodeExecutor) => void;
  /** Read an environment variable. */
  env: (name: string) => string | undefined;
}

export interface flowenginePlugin {
  name: string;
  version?: string;
  description?: string;
  setup: (ctx: PluginContext) => void | Promise<void>;
}

export interface PluginManager {
  register(plugin: flowenginePlugin): Promise<void>;
  get<T>(pluginName: string): unknown;
  list(): string[];
}

export function createPluginManager(
  initialContext: Omit<PluginContext, 'registerNode' | 'registerExecutor'> & {
    registerNode: (d: NodeDefinition) => void;
    registerExecutor: (e: NodeExecutor) => void;
  },
): PluginManager {
  const context: PluginContext = {
    registerNode: initialContext.registerNode,
    registerExecutor: initialContext.registerExecutor,
    env: initialContext.env,
  };
  const registry = new Map<string, unknown>();
  const names: string[] = [];

  return {
    async register(plugin) {
      if (names.includes(plugin.name)) {
        throw new Error(`Plugin "${plugin.name}" is already registered.`);
      }
      await plugin.setup(context);
      names.push(plugin.name);
      registry.set(plugin.name, plugin);
    },
    get<T>(pluginName: string): unknown {
      return registry.get(pluginName);
    },
    list() {
      return [...names];
    },
  };
}
