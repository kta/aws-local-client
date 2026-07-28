import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { ecr } from "./ecr";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/ecr wire contract", () => {
  it("listRepositories calls ecr_list_repositories with { profile }", async () => {
    await ecr.listRepositories(profile);
    expect(invoke).toHaveBeenCalledWith("ecr_list_repositories", { profile });
  });

  it("createRepository calls ecr_create_repository with { profile, name }", async () => {
    await ecr.createRepository(profile, "repo1");
    expect(invoke).toHaveBeenCalledWith("ecr_create_repository", { profile, name: "repo1" });
  });

  it("deleteRepository calls ecr_delete_repository with { profile, name, force }", async () => {
    await ecr.deleteRepository(profile, "repo1", true);
    expect(invoke).toHaveBeenCalledWith("ecr_delete_repository", {
      profile,
      name: "repo1",
      force: true,
    });
  });

  it("listImages calls ecr_list_images with { profile, name }", async () => {
    await ecr.listImages(profile, "repo1");
    expect(invoke).toHaveBeenCalledWith("ecr_list_images", { profile, name: "repo1" });
  });
});
