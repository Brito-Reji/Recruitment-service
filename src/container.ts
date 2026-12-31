import { env } from './config/env';
import { HealthController } from './controllers/health.controller';
import type { IHealthController } from './controllers/interfaces/health.controller.interface';
import { HealthService } from './services/health.service';
import type { IHealthService } from './services/interfaces/health.service.interface';

export interface AppContainer {
  healthService: IHealthService;
  healthController: IHealthController;
}

export interface ContainerOverrides {
  healthService?: IHealthService;
}

export function createContainer(overrides: ContainerOverrides = {}): AppContainer {
  const healthService = overrides.healthService ?? new HealthService(env.serviceName);
  const healthController = new HealthController(healthService);

  return {
    healthService,
    healthController,
  };
}
