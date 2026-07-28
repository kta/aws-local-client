import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { apigateway } from "./apigateway";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/apigateway wire contract", () => {
  it("listApis calls apigw_list_apis with { profile }", async () => {
    await apigateway.listApis(profile);
    expect(invoke).toHaveBeenCalledWith("apigw_list_apis", { profile });
  });

  it("createApi passes description as undefined when omitted", async () => {
    await apigateway.createApi(profile, "api1");
    expect(invoke).toHaveBeenCalledWith("apigw_create_api", {
      profile,
      name: "api1",
      description: undefined,
    });
  });

  it("createApi passes description when provided", async () => {
    await apigateway.createApi(profile, "api1", "desc");
    expect(invoke).toHaveBeenCalledWith("apigw_create_api", {
      profile,
      name: "api1",
      description: "desc",
    });
  });

  it("deleteApi calls apigw_delete_api with { profile, id }", async () => {
    await apigateway.deleteApi(profile, "id1");
    expect(invoke).toHaveBeenCalledWith("apigw_delete_api", { profile, id: "id1" });
  });

  it("getResources calls apigw_get_resources with { profile, apiId }", async () => {
    await apigateway.getResources(profile, "api1");
    expect(invoke).toHaveBeenCalledWith("apigw_get_resources", { profile, apiId: "api1" });
  });

  it("createResource calls apigw_create_resource with profile/apiId/parentId/pathPart", async () => {
    await apigateway.createResource(profile, "api1", "parent1", "path");
    expect(invoke).toHaveBeenCalledWith("apigw_create_resource", {
      profile,
      apiId: "api1",
      parentId: "parent1",
      pathPart: "path",
    });
  });

  it("putMethod calls apigw_put_method with profile/apiId/resourceId/httpMethod/integration", async () => {
    const integration = { kind: "mock" } as const;
    await apigateway.putMethod(profile, "api1", "res1", "GET", integration);
    expect(invoke).toHaveBeenCalledWith("apigw_put_method", {
      profile,
      apiId: "api1",
      resourceId: "res1",
      httpMethod: "GET",
      integration,
    });
  });

  it("createDeployment calls apigw_create_deployment with { profile, apiId, stageName }", async () => {
    await apigateway.createDeployment(profile, "api1", "prod");
    expect(invoke).toHaveBeenCalledWith("apigw_create_deployment", {
      profile,
      apiId: "api1",
      stageName: "prod",
    });
  });

  it("listStages calls apigw_list_stages with { profile, apiId }", async () => {
    await apigateway.listStages(profile, "api1");
    expect(invoke).toHaveBeenCalledWith("apigw_list_stages", { profile, apiId: "api1" });
  });

  it("listApiKeys calls apigw_list_api_keys with { profile }", async () => {
    await apigateway.listApiKeys(profile);
    expect(invoke).toHaveBeenCalledWith("apigw_list_api_keys", { profile });
  });

  it("createApiKey calls apigw_create_api_key with { profile, name }", async () => {
    await apigateway.createApiKey(profile, "key1");
    expect(invoke).toHaveBeenCalledWith("apigw_create_api_key", { profile, name: "key1" });
  });

  it("deleteApiKey calls apigw_delete_api_key with { profile, id }", async () => {
    await apigateway.deleteApiKey(profile, "key1");
    expect(invoke).toHaveBeenCalledWith("apigw_delete_api_key", { profile, id: "key1" });
  });
});
