import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { s3, type BucketTag } from "./s3";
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

describe("api/s3 wire contract", () => {
  it("listBuckets calls s3_list_buckets with { profile }", async () => {
    await s3.listBuckets(profile);
    expect(invoke).toHaveBeenCalledWith("s3_list_buckets", { profile });
  });

  it("createBucket calls s3_create_bucket with { profile, name }", async () => {
    await s3.createBucket(profile, "b");
    expect(invoke).toHaveBeenCalledWith("s3_create_bucket", { profile, name: "b" });
  });

  it("deleteBucket calls s3_delete_bucket with { profile, name }", async () => {
    await s3.deleteBucket(profile, "b");
    expect(invoke).toHaveBeenCalledWith("s3_delete_bucket", { profile, name: "b" });
  });

  it("listObjects without nextToken passes nextToken: undefined", async () => {
    await s3.listObjects(profile, "b", "p/");
    expect(invoke).toHaveBeenCalledWith("s3_list_objects", {
      profile,
      bucket: "b",
      prefix: "p/",
      nextToken: undefined,
    });
  });

  it("listObjects with nextToken passes it through", async () => {
    await s3.listObjects(profile, "b", "p/", "tok");
    expect(invoke).toHaveBeenCalledWith("s3_list_objects", {
      profile,
      bucket: "b",
      prefix: "p/",
      nextToken: "tok",
    });
  });

  it("headObject calls s3_head_object with { profile, bucket, key }", async () => {
    await s3.headObject(profile, "b", "k");
    expect(invoke).toHaveBeenCalledWith("s3_head_object", { profile, bucket: "b", key: "k" });
  });

  it("putObject without contentType passes contentType: undefined", async () => {
    await s3.putObject(profile, "b", "k", "Zm9v");
    expect(invoke).toHaveBeenCalledWith("s3_put_object", {
      profile,
      bucket: "b",
      key: "k",
      bodyBase64: "Zm9v",
      contentType: undefined,
    });
  });

  it("putObject with contentType passes it through", async () => {
    await s3.putObject(profile, "b", "k", "Zm9v", "text/plain");
    expect(invoke).toHaveBeenCalledWith("s3_put_object", {
      profile,
      bucket: "b",
      key: "k",
      bodyBase64: "Zm9v",
      contentType: "text/plain",
    });
  });

  it("downloadObject calls s3_download_object with { profile, bucket, key, destPath }", async () => {
    await s3.downloadObject(profile, "b", "k", "/tmp/x");
    expect(invoke).toHaveBeenCalledWith("s3_download_object", {
      profile,
      bucket: "b",
      key: "k",
      destPath: "/tmp/x",
    });
  });

  it("deleteObject calls s3_delete_object with { profile, bucket, key }", async () => {
    await s3.deleteObject(profile, "b", "k");
    expect(invoke).toHaveBeenCalledWith("s3_delete_object", { profile, bucket: "b", key: "k" });
  });

  it("getBucketProperties calls s3_get_bucket_properties with { profile, bucket }", async () => {
    await s3.getBucketProperties(profile, "b");
    expect(invoke).toHaveBeenCalledWith("s3_get_bucket_properties", { profile, bucket: "b" });
  });

  it("setVersioning calls s3_set_versioning with { profile, bucket, enabled }", async () => {
    await s3.setVersioning(profile, "b", true);
    expect(invoke).toHaveBeenCalledWith("s3_set_versioning", {
      profile,
      bucket: "b",
      enabled: true,
    });
  });

  it("putBucketTagging calls s3_put_bucket_tagging with { profile, bucket, tags }", async () => {
    const tags: BucketTag[] = [{ key: "k", value: "v" }];
    await s3.putBucketTagging(profile, "b", tags);
    expect(invoke).toHaveBeenCalledWith("s3_put_bucket_tagging", { profile, bucket: "b", tags });
  });

  it("putBucketCors calls s3_put_bucket_cors with { profile, bucket, corsJson }", async () => {
    await s3.putBucketCors(profile, "b", "{}");
    expect(invoke).toHaveBeenCalledWith("s3_put_bucket_cors", {
      profile,
      bucket: "b",
      corsJson: "{}",
    });
  });

  it("putBucketPolicy calls s3_put_bucket_policy with { profile, bucket, policyJson }", async () => {
    await s3.putBucketPolicy(profile, "b", "{}");
    expect(invoke).toHaveBeenCalledWith("s3_put_bucket_policy", {
      profile,
      bucket: "b",
      policyJson: "{}",
    });
  });

  it("listObjectVersions calls s3_list_object_versions with { profile, bucket, prefix }", async () => {
    await s3.listObjectVersions(profile, "b", "p/");
    expect(invoke).toHaveBeenCalledWith("s3_list_object_versions", {
      profile,
      bucket: "b",
      prefix: "p/",
    });
  });

  it("downloadObjectVersion calls s3_download_object_version with all args", async () => {
    await s3.downloadObjectVersion(profile, "b", "k", "v1", "/tmp/x");
    expect(invoke).toHaveBeenCalledWith("s3_download_object_version", {
      profile,
      bucket: "b",
      key: "k",
      versionId: "v1",
      destPath: "/tmp/x",
    });
  });

  it("copyObject calls s3_copy_object with { profile, bucket, sourceKey, destKey }", async () => {
    await s3.copyObject(profile, "b", "src", "dst");
    expect(invoke).toHaveBeenCalledWith("s3_copy_object", {
      profile,
      bucket: "b",
      sourceKey: "src",
      destKey: "dst",
    });
  });

  it("createFolder calls s3_create_folder with { profile, bucket, prefix }", async () => {
    await s3.createFolder(profile, "b", "p/");
    expect(invoke).toHaveBeenCalledWith("s3_create_folder", { profile, bucket: "b", prefix: "p/" });
  });

  it("uploadFile calls s3_upload_file with { profile, bucket, key, srcPath }", async () => {
    await s3.uploadFile(profile, "b", "k", "/tmp/x");
    expect(invoke).toHaveBeenCalledWith("s3_upload_file", {
      profile,
      bucket: "b",
      key: "k",
      srcPath: "/tmp/x",
    });
  });
});
