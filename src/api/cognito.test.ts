import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { cognito } from "./cognito";
import type { ConnectionProfile } from "./types";

const profile = {
  id: "p1",
  name: "local",
  endpointUrl: "http://localhost:4566",
  region: "us-east-1",
  accessKeyId: "test",
  secretAccessKey: "test",
} as ConnectionProfile;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/cognito wire contract", () => {
  it("listUserPools calls cognito_list_user_pools with { profile }", async () => {
    await cognito.listUserPools(profile);
    expect(invoke).toHaveBeenCalledWith("cognito_list_user_pools", { profile });
  });

  it("createUserPool calls cognito_create_user_pool with { profile, name }", async () => {
    await cognito.createUserPool(profile, "pool");
    expect(invoke).toHaveBeenCalledWith("cognito_create_user_pool", { profile, name: "pool" });
  });

  it("deleteUserPool calls cognito_delete_user_pool with { profile, id }", async () => {
    await cognito.deleteUserPool(profile, "id1");
    expect(invoke).toHaveBeenCalledWith("cognito_delete_user_pool", { profile, id: "id1" });
  });

  it("getUserPool calls cognito_get_user_pool with { profile, id }", async () => {
    await cognito.getUserPool(profile, "id1");
    expect(invoke).toHaveBeenCalledWith("cognito_get_user_pool", { profile, id: "id1" });
  });

  it("listUsers calls cognito_list_users with { profile, poolId }", async () => {
    await cognito.listUsers(profile, "pool1");
    expect(invoke).toHaveBeenCalledWith("cognito_list_users", { profile, poolId: "pool1" });
  });

  it("adminCreateUser without email/tempPassword passes them as undefined", async () => {
    await cognito.adminCreateUser(profile, "pool1", "u");
    expect(invoke).toHaveBeenCalledWith("cognito_admin_create_user", {
      profile,
      poolId: "pool1",
      username: "u",
      email: undefined,
      tempPassword: undefined,
    });
  });

  it("adminCreateUser with email/tempPassword passes them through", async () => {
    await cognito.adminCreateUser(profile, "pool1", "u", "u@example.com", "Temp1!");
    expect(invoke).toHaveBeenCalledWith("cognito_admin_create_user", {
      profile,
      poolId: "pool1",
      username: "u",
      email: "u@example.com",
      tempPassword: "Temp1!",
    });
  });

  it("adminSetUserPassword calls cognito_admin_set_user_password with all args", async () => {
    await cognito.adminSetUserPassword(profile, "pool1", "u", "Pw1!", true);
    expect(invoke).toHaveBeenCalledWith("cognito_admin_set_user_password", {
      profile,
      poolId: "pool1",
      username: "u",
      password: "Pw1!",
      permanent: true,
    });
  });

  it("adminEnableUser calls cognito_admin_enable_user with { profile, poolId, username }", async () => {
    await cognito.adminEnableUser(profile, "pool1", "u");
    expect(invoke).toHaveBeenCalledWith("cognito_admin_enable_user", {
      profile,
      poolId: "pool1",
      username: "u",
    });
  });

  it("adminDisableUser calls cognito_admin_disable_user with { profile, poolId, username }", async () => {
    await cognito.adminDisableUser(profile, "pool1", "u");
    expect(invoke).toHaveBeenCalledWith("cognito_admin_disable_user", {
      profile,
      poolId: "pool1",
      username: "u",
    });
  });

  it("adminDeleteUser calls cognito_admin_delete_user with { profile, poolId, username }", async () => {
    await cognito.adminDeleteUser(profile, "pool1", "u");
    expect(invoke).toHaveBeenCalledWith("cognito_admin_delete_user", {
      profile,
      poolId: "pool1",
      username: "u",
    });
  });

  it("listUserPoolClients calls cognito_list_user_pool_clients with { profile, poolId }", async () => {
    await cognito.listUserPoolClients(profile, "pool1");
    expect(invoke).toHaveBeenCalledWith("cognito_list_user_pool_clients", {
      profile,
      poolId: "pool1",
    });
  });

  it("createUserPoolClient calls cognito_create_user_pool_client with { profile, poolId, name }", async () => {
    await cognito.createUserPoolClient(profile, "pool1", "client");
    expect(invoke).toHaveBeenCalledWith("cognito_create_user_pool_client", {
      profile,
      poolId: "pool1",
      name: "client",
    });
  });

  it("deleteUserPoolClient calls cognito_delete_user_pool_client with { profile, poolId, clientId }", async () => {
    await cognito.deleteUserPoolClient(profile, "pool1", "client1");
    expect(invoke).toHaveBeenCalledWith("cognito_delete_user_pool_client", {
      profile,
      poolId: "pool1",
      clientId: "client1",
    });
  });

  it("listGroups calls cognito_list_groups with { profile, poolId }", async () => {
    await cognito.listGroups(profile, "pool1");
    expect(invoke).toHaveBeenCalledWith("cognito_list_groups", { profile, poolId: "pool1" });
  });

  it("createGroup without description passes description: undefined", async () => {
    await cognito.createGroup(profile, "pool1", "g");
    expect(invoke).toHaveBeenCalledWith("cognito_create_group", {
      profile,
      poolId: "pool1",
      name: "g",
      description: undefined,
    });
  });

  it("createGroup with description passes it through", async () => {
    await cognito.createGroup(profile, "pool1", "g", "desc");
    expect(invoke).toHaveBeenCalledWith("cognito_create_group", {
      profile,
      poolId: "pool1",
      name: "g",
      description: "desc",
    });
  });

  it("deleteGroup calls cognito_delete_group with { profile, poolId, name }", async () => {
    await cognito.deleteGroup(profile, "pool1", "g");
    expect(invoke).toHaveBeenCalledWith("cognito_delete_group", {
      profile,
      poolId: "pool1",
      name: "g",
    });
  });
});
