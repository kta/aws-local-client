import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import {
  lambda,
  type CreateFunctionRequest,
  type PublishLayerRequest,
  type UpdateFunctionConfigRequest,
} from "./lambda";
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

describe("api/lambda wire contract", () => {
  it("listFunctions calls lambda_list_functions with { profile }", async () => {
    await lambda.listFunctions(profile);
    expect(invoke).toHaveBeenCalledWith("lambda_list_functions", { profile });
  });

  it("getFunction calls lambda_get_function with { profile, name }", async () => {
    await lambda.getFunction(profile, "fn");
    expect(invoke).toHaveBeenCalledWith("lambda_get_function", { profile, name: "fn" });
  });

  it("createFunction calls lambda_create_function with { profile, req }", async () => {
    const req: CreateFunctionRequest = {
      name: "fn",
      runtime: "nodejs20.x",
      handler: "index.handler",
      zipPath: "/tmp/fn.zip",
    };
    await lambda.createFunction(profile, req);
    expect(invoke).toHaveBeenCalledWith("lambda_create_function", { profile, req });
  });

  it("updateFunctionCode calls lambda_update_function_code with { profile, name, zipPath }", async () => {
    await lambda.updateFunctionCode(profile, "fn", "/tmp/fn.zip");
    expect(invoke).toHaveBeenCalledWith("lambda_update_function_code", {
      profile,
      name: "fn",
      zipPath: "/tmp/fn.zip",
    });
  });

  it("updateFunctionConfig calls lambda_update_function_config with { profile, name, req }", async () => {
    const req: UpdateFunctionConfigRequest = {
      memorySize: 128,
      timeout: 3,
      environment: [],
    };
    await lambda.updateFunctionConfig(profile, "fn", req);
    expect(invoke).toHaveBeenCalledWith("lambda_update_function_config", {
      profile,
      name: "fn",
      req,
    });
  });

  it("deleteFunction calls lambda_delete_function with { profile, name }", async () => {
    await lambda.deleteFunction(profile, "fn");
    expect(invoke).toHaveBeenCalledWith("lambda_delete_function", { profile, name: "fn" });
  });

  it("invoke calls lambda_invoke with { profile, name, payload }", async () => {
    await lambda.invoke(profile, "fn", "{}");
    expect(invoke).toHaveBeenCalledWith("lambda_invoke", { profile, name: "fn", payload: "{}" });
  });

  it("listLayers calls lambda_list_layers with { profile }", async () => {
    await lambda.listLayers(profile);
    expect(invoke).toHaveBeenCalledWith("lambda_list_layers", { profile });
  });

  it("publishLayerVersion calls lambda_publish_layer_version with { profile, req }", async () => {
    const req: PublishLayerRequest = {
      name: "layer",
      zipPath: "/tmp/l.zip",
      compatibleRuntimes: ["nodejs20.x"],
    };
    await lambda.publishLayerVersion(profile, req);
    expect(invoke).toHaveBeenCalledWith("lambda_publish_layer_version", { profile, req });
  });

  it("deleteLayerVersion calls lambda_delete_layer_version with { profile, name, version }", async () => {
    await lambda.deleteLayerVersion(profile, "layer", 3);
    expect(invoke).toHaveBeenCalledWith("lambda_delete_layer_version", {
      profile,
      name: "layer",
      version: 3,
    });
  });
});
