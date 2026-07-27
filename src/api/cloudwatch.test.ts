import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import {
  cloudwatch,
  type GetMetricStatisticsRequest,
  type PutMetricAlarmRequest,
} from "./cloudwatch";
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

describe("api/cloudwatch wire contract", () => {
  it("listLogGroups calls cw_list_log_groups with { profile }", async () => {
    await cloudwatch.listLogGroups(profile);
    expect(invoke).toHaveBeenCalledWith("cw_list_log_groups", { profile });
  });

  it("createLogGroup calls cw_create_log_group with { profile, name }", async () => {
    await cloudwatch.createLogGroup(profile, "g");
    expect(invoke).toHaveBeenCalledWith("cw_create_log_group", { profile, name: "g" });
  });

  it("deleteLogGroup calls cw_delete_log_group with { profile, name }", async () => {
    await cloudwatch.deleteLogGroup(profile, "g");
    expect(invoke).toHaveBeenCalledWith("cw_delete_log_group", { profile, name: "g" });
  });

  it("listLogStreams calls cw_list_log_streams with { profile, group }", async () => {
    await cloudwatch.listLogStreams(profile, "g");
    expect(invoke).toHaveBeenCalledWith("cw_list_log_streams", { profile, group: "g" });
  });

  it("getLogEvents calls cw_get_log_events with { profile, group, stream }", async () => {
    await cloudwatch.getLogEvents(profile, "g", "s");
    expect(invoke).toHaveBeenCalledWith("cw_get_log_events", { profile, group: "g", stream: "s" });
  });

  it("filterLogEvents calls cw_filter_log_events with { profile, group, pattern }", async () => {
    await cloudwatch.filterLogEvents(profile, "g", "ERROR");
    expect(invoke).toHaveBeenCalledWith("cw_filter_log_events", {
      profile,
      group: "g",
      pattern: "ERROR",
    });
  });

  it("listMetrics without namespace passes namespace: undefined", async () => {
    await cloudwatch.listMetrics(profile);
    expect(invoke).toHaveBeenCalledWith("cw_list_metrics", { profile, namespace: undefined });
  });

  it("listMetrics with namespace passes it through", async () => {
    await cloudwatch.listMetrics(profile, "AWS/Lambda");
    expect(invoke).toHaveBeenCalledWith("cw_list_metrics", { profile, namespace: "AWS/Lambda" });
  });

  it("getMetricStatistics calls cw_get_metric_statistics with { profile, req }", async () => {
    const req: GetMetricStatisticsRequest = {
      namespace: "AWS/Lambda",
      metricName: "Invocations",
      dimensions: [],
      periodSec: 60,
      stat: "Sum",
      startIso: "2024-01-01T00:00:00Z",
      endIso: "2024-01-01T01:00:00Z",
    };
    await cloudwatch.getMetricStatistics(profile, req);
    expect(invoke).toHaveBeenCalledWith("cw_get_metric_statistics", { profile, req });
  });

  it("describeAlarms calls cw_describe_alarms with { profile }", async () => {
    await cloudwatch.describeAlarms(profile);
    expect(invoke).toHaveBeenCalledWith("cw_describe_alarms", { profile });
  });

  it("putMetricAlarm calls cw_put_metric_alarm with { profile, req }", async () => {
    const req: PutMetricAlarmRequest = {
      name: "a",
      namespace: "AWS/Lambda",
      metricName: "Errors",
      stat: "Sum",
      periodSec: 60,
      threshold: 1,
      comparison: "GreaterThanThreshold",
    };
    await cloudwatch.putMetricAlarm(profile, req);
    expect(invoke).toHaveBeenCalledWith("cw_put_metric_alarm", { profile, req });
  });

  it("deleteAlarms calls cw_delete_alarms with { profile, names }", async () => {
    await cloudwatch.deleteAlarms(profile, ["a", "b"]);
    expect(invoke).toHaveBeenCalledWith("cw_delete_alarms", { profile, names: ["a", "b"] });
  });
});
