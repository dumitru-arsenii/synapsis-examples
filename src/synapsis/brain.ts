import { createBrain } from "@synapsis/brain";
import type { InvoiceIntakeBrain, InvoiceIntakeRuntimeOptions } from "./types.js";

let configuredBrain: InvoiceIntakeBrain | undefined;
let configuredVersion = 0;

function requireConfiguredBrain(): InvoiceIntakeBrain {
  if (!configuredBrain) {
    throw new Error("Invoice intake Synapsis brain is not configured.");
  }

  return configuredBrain;
}

function createLazyRegisteredExecutableFactory<
  K extends "createAction" | "createNeuron" | "createPathway"
>(method: K): InvoiceIntakeBrain[K] {
  return ((definition: unknown) => {
    let cachedVersion = -1;
    let cachedExecutable: unknown;

    const getExecutable = () => {
      if (!cachedExecutable || cachedVersion !== configuredVersion) {
        const instance = requireConfiguredBrain();
        cachedExecutable = (instance[method] as (input: unknown) => unknown)(definition);
        cachedVersion = configuredVersion;
      }

      return cachedExecutable as Record<PropertyKey, unknown>;
    };

    return new Proxy(
      {},
      {
        get(_target, property) {
          const executable = getExecutable();
          const value = executable[property];

          return typeof value === "function" ? value.bind(executable) : value;
        }
      }
    );
  }) as InvoiceIntakeBrain[K];
}

export const brain = {
  createAction: createLazyRegisteredExecutableFactory("createAction"),
  createNeuron: createLazyRegisteredExecutableFactory("createNeuron"),
  createPathway: createLazyRegisteredExecutableFactory("createPathway"),
  startExecutionWorker(label?: string) {
    return requireConfiguredBrain().startExecutionWorker(label);
  }
};

export function configureInvoiceIntakeBrain(options: InvoiceIntakeRuntimeOptions) {
  configuredBrain = createBrain({
    agent: options.agent,
    cortex: options.cortex,
    options: {
      pathwayWaitIntervalMs: 10,
      executableWaitIntervalMs: 10,
      pathwayWaitTimeoutMs: options.pathwayWaitTimeoutMs ?? 120_000,
      executableWaitTimeoutMs: 1_000,
      pathwayMaxRetries: 1,
      executableMaxRetries: 1
    }
  });

  configuredVersion += 1;

  return configuredBrain;
}
