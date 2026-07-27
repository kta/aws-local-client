import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { sns, type PublishRequest } from "./sns";
import type { ConnectionProfile } from "./types";

const profile = {
  id: "p1",
  name: "local",
  endpointUrl: "http://localhost:4566",
  region: "us-east-1",
  accessKeyId: "test",
  secretAccessKey: "test",
} as ConnectionProfile;

const topicArn = "arn:aws:sns:us-east-1:000000000000:t";

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/sns wire contract", () => {
  it("listTopics calls sns_list_topics with { profile }", async () => {
    await sns.listTopics(profile);
    expect(invoke).toHaveBeenCalledWith("sns_list_topics", { profile });
  });

  it("createTopic calls sns_create_topic with { profile, name, fifo }", async () => {
    await sns.createTopic(profile, "t", false);
    expect(invoke).toHaveBeenCalledWith("sns_create_topic", { profile, name: "t", fifo: false });
  });

  it("deleteTopic calls sns_delete_topic with { profile, topicArn }", async () => {
    await sns.deleteTopic(profile, topicArn);
    expect(invoke).toHaveBeenCalledWith("sns_delete_topic", { profile, topicArn });
  });

  it("listSubscriptions calls sns_list_subscriptions with { profile, topicArn }", async () => {
    await sns.listSubscriptions(profile, topicArn);
    expect(invoke).toHaveBeenCalledWith("sns_list_subscriptions", { profile, topicArn });
  });

  it("subscribeSqs calls sns_subscribe_sqs with all args (filterPolicy null)", async () => {
    await sns.subscribeSqs(profile, topicArn, "arn:queue", null, true);
    expect(invoke).toHaveBeenCalledWith("sns_subscribe_sqs", {
      profile,
      topicArn,
      queueArn: "arn:queue",
      filterPolicy: null,
      rawDelivery: true,
    });
  });

  it("subscribeSqs passes a non-null filterPolicy through", async () => {
    await sns.subscribeSqs(profile, topicArn, "arn:queue", "{}", false);
    expect(invoke).toHaveBeenCalledWith("sns_subscribe_sqs", {
      profile,
      topicArn,
      queueArn: "arn:queue",
      filterPolicy: "{}",
      rawDelivery: false,
    });
  });

  it("unsubscribe calls sns_unsubscribe with { profile, subscriptionArn }", async () => {
    await sns.unsubscribe(profile, "arn:sub");
    expect(invoke).toHaveBeenCalledWith("sns_unsubscribe", { profile, subscriptionArn: "arn:sub" });
  });

  it("publish calls sns_publish with { profile, topicArn, req }", async () => {
    const req: PublishRequest = { message: "hi" };
    await sns.publish(profile, topicArn, req);
    expect(invoke).toHaveBeenCalledWith("sns_publish", { profile, topicArn, req });
  });

  it("getTopicAttributes calls sns_get_topic_attributes with { profile, topicArn }", async () => {
    await sns.getTopicAttributes(profile, topicArn);
    expect(invoke).toHaveBeenCalledWith("sns_get_topic_attributes", { profile, topicArn });
  });

  it("setDisplayName calls sns_set_display_name with { profile, topicArn, displayName }", async () => {
    await sns.setDisplayName(profile, topicArn, "Name");
    expect(invoke).toHaveBeenCalledWith("sns_set_display_name", {
      profile,
      topicArn,
      displayName: "Name",
    });
  });

  it("listAllSubscriptions calls sns_list_all_subscriptions with { profile }", async () => {
    await sns.listAllSubscriptions(profile);
    expect(invoke).toHaveBeenCalledWith("sns_list_all_subscriptions", { profile });
  });

  it("listTopicTags calls sns_list_topic_tags with { profile, topicArn }", async () => {
    await sns.listTopicTags(profile, topicArn);
    expect(invoke).toHaveBeenCalledWith("sns_list_topic_tags", { profile, topicArn });
  });

  it("tagTopic calls sns_tag_topic with { profile, topicArn, key, value }", async () => {
    await sns.tagTopic(profile, topicArn, "k", "v");
    expect(invoke).toHaveBeenCalledWith("sns_tag_topic", { profile, topicArn, key: "k", value: "v" });
  });

  it("untagTopic calls sns_untag_topic with { profile, topicArn, key }", async () => {
    await sns.untagTopic(profile, topicArn, "k");
    expect(invoke).toHaveBeenCalledWith("sns_untag_topic", { profile, topicArn, key: "k" });
  });
});
