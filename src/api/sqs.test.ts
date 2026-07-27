import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import {
  sqs,
  type CreateQueueRequest,
  type QueueAttributesUpdate,
  type SendMessageRequest,
} from "./sqs";
import type { ConnectionProfile } from "./types";

const profile = {
  id: "p1",
  name: "local",
  endpointUrl: "http://localhost:4566",
  region: "us-east-1",
  accessKeyId: "test",
  secretAccessKey: "test",
} as ConnectionProfile;

const url = "http://localhost:4566/000000000000/q";

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/sqs wire contract", () => {
  it("listQueues calls sqs_list_queues with { profile }", async () => {
    await sqs.listQueues(profile);
    expect(invoke).toHaveBeenCalledWith("sqs_list_queues", { profile });
  });

  it("getQueue calls sqs_get_queue with { profile, queueUrl }", async () => {
    await sqs.getQueue(profile, url);
    expect(invoke).toHaveBeenCalledWith("sqs_get_queue", { profile, queueUrl: url });
  });

  it("createQueue calls sqs_create_queue with { profile, req }", async () => {
    const req: CreateQueueRequest = { name: "q", fifo: false };
    await sqs.createQueue(profile, req);
    expect(invoke).toHaveBeenCalledWith("sqs_create_queue", { profile, req });
  });

  it("deleteQueue calls sqs_delete_queue with { profile, queueUrl }", async () => {
    await sqs.deleteQueue(profile, url);
    expect(invoke).toHaveBeenCalledWith("sqs_delete_queue", { profile, queueUrl: url });
  });

  it("setQueueAttributes calls sqs_set_queue_attributes with { profile, queueUrl, req }", async () => {
    const req: QueueAttributesUpdate = {
      visibilityTimeout: 30,
      retentionPeriod: 345600,
      delaySeconds: 0,
    };
    await sqs.setQueueAttributes(profile, url, req);
    expect(invoke).toHaveBeenCalledWith("sqs_set_queue_attributes", { profile, queueUrl: url, req });
  });

  it("sendMessage calls sqs_send_message with { profile, queueUrl, req }", async () => {
    const req: SendMessageRequest = { body: "hi" };
    await sqs.sendMessage(profile, url, req);
    expect(invoke).toHaveBeenCalledWith("sqs_send_message", { profile, queueUrl: url, req });
  });

  it("receiveMessages calls sqs_receive_messages with { profile, queueUrl }", async () => {
    await sqs.receiveMessages(profile, url);
    expect(invoke).toHaveBeenCalledWith("sqs_receive_messages", { profile, queueUrl: url });
  });

  it("deleteMessage calls sqs_delete_message with { profile, queueUrl, receiptHandle }", async () => {
    await sqs.deleteMessage(profile, url, "rh");
    expect(invoke).toHaveBeenCalledWith("sqs_delete_message", {
      profile,
      queueUrl: url,
      receiptHandle: "rh",
    });
  });

  it("purgeQueue calls sqs_purge_queue with { profile, queueUrl }", async () => {
    await sqs.purgeQueue(profile, url);
    expect(invoke).toHaveBeenCalledWith("sqs_purge_queue", { profile, queueUrl: url });
  });

  it("listQueueTags calls sqs_list_queue_tags with { profile, queueUrl }", async () => {
    await sqs.listQueueTags(profile, url);
    expect(invoke).toHaveBeenCalledWith("sqs_list_queue_tags", { profile, queueUrl: url });
  });

  it("tagQueue calls sqs_tag_queue with { profile, queueUrl, key, value }", async () => {
    await sqs.tagQueue(profile, url, "k", "v");
    expect(invoke).toHaveBeenCalledWith("sqs_tag_queue", {
      profile,
      queueUrl: url,
      key: "k",
      value: "v",
    });
  });

  it("untagQueue calls sqs_untag_queue with { profile, queueUrl, key }", async () => {
    await sqs.untagQueue(profile, url, "k");
    expect(invoke).toHaveBeenCalledWith("sqs_untag_queue", { profile, queueUrl: url, key: "k" });
  });

  it("listDlqSources calls sqs_list_dlq_sources with { profile, queueUrl }", async () => {
    await sqs.listDlqSources(profile, url);
    expect(invoke).toHaveBeenCalledWith("sqs_list_dlq_sources", { profile, queueUrl: url });
  });
});
