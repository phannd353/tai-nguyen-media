import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { INestApplication } from '@nestjs/common';

import { InfrastructureHelper } from '../helper/infrastructure.helper';
import { createTestingAppModule } from '../helper/app.helper';
import { UserWithRole } from 'better-auth/plugins';
import { ROLES, } from '@/lib/permissions';
import { AuthHelper } from '../helper/auth.helper';
import { ResourceService } from '@/modules/resource/resource.service';

describe('ResourceService integration', () => {
  let app: INestApplication;
  let infraHelper: InfrastructureHelper;
  let user: UserWithRole;
  const adminCredentials = {
    email: 'admin@example.com',
    password: 'adminpassword',
    role: ROLES.ADMIN,
  };
  const credentials = {
    email: 'test@example.com',
    password: 'password123',
    role: ROLES.USER,
  };

  beforeAll(async () => {
    infraHelper = new InfrastructureHelper();
    await infraHelper.startInfrastructure();

    app = await createTestingAppModule(infraHelper);

    const authHelper = app.get(AuthHelper);

    await authHelper.registerUser(adminCredentials);
    user = (await authHelper.registerUser(credentials)).user;
  }, 30000);

  afterAll(async () => {
    await app.close();
    await infraHelper.stopInfrastructure();
  });

  it('should successfully create a resource', async () => {
    const resourceService = app.get(ResourceService);

    const result = await resourceService.createResource(user.id, {
      title: 'Integration resource',
      slug: `integration-resource-${Date.now()}`,
      description: 'Created through the ResourceService integration test.',
      price: 0,
    });

    expect(result.success).toBe(true);
    expect(result.id).toEqual(expect.any(String));
  });
});
