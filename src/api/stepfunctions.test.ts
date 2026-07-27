import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { stepfunctions } from "./stepfunctions";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/stepfunctions wire contract", () => {
  it("listStateMachines calls sfn_list_state_machines with { profile }", async () => {
    await stepfunctions.listStateMachines(profile);
    expect(invoke).toHaveBeenCalledWith("sfn_list_state_machines", { profile });
  });

  it("createStateMachine calls sfn_create_state_machine with { profile, name, definition }", async () => {
    await stepfunctions.createStateMachine(profile, "sm1", "{}");
    expect(invoke).toHaveBeenCalledWith("sfn_create_state_machine", {
      profile,
      name: "sm1",
      definition: "{}",
    });
  });

  it("updateStateMachine calls sfn_update_state_machine with { profile, arn, definition }", async () => {
    await stepfunctions.updateStateMachine(profile, "arn:sm", "{}");
    expect(invoke).toHaveBeenCalledWith("sfn_update_state_machine", {
      profile,
      arn: "arn:sm",
      definition: "{}",
    });
  });

  it("deleteStateMachine calls sfn_delete_state_machine with { profile, arn }", async () => {
    await stepfunctions.deleteStateMachine(profile, "arn:sm");
    expect(invoke).toHaveBeenCalledWith("sfn_delete_state_machine", { profile, arn: "arn:sm" });
  });

  it("describeStateMachine calls sfn_describe_state_machine with { profile, arn }", async () => {
    await stepfunctions.describeStateMachine(profile, "arn:sm");
    expect(invoke).toHaveBeenCalledWith("sfn_describe_state_machine", { profile, arn: "arn:sm" });
  });

  it("startExecution calls sfn_start_execution with { profile, arn, input }", async () => {
    await stepfunctions.startExecution(profile, "arn:sm", "{}");
    expect(invoke).toHaveBeenCalledWith("sfn_start_execution", {
      profile,
      arn: "arn:sm",
      input: "{}",
    });
  });

  it("listExecutions calls sfn_list_executions with { profile, arn }", async () => {
    await stepfunctions.listExecutions(profile, "arn:sm");
    expect(invoke).toHaveBeenCalledWith("sfn_list_executions", { profile, arn: "arn:sm" });
  });

  it("describeExecution calls sfn_describe_execution with { profile, executionArn }", async () => {
    await stepfunctions.describeExecution(profile, "arn:exec");
    expect(invoke).toHaveBeenCalledWith("sfn_describe_execution", {
      profile,
      executionArn: "arn:exec",
    });
  });

  it("getExecutionHistory calls sfn_get_execution_history with { profile, executionArn }", async () => {
    await stepfunctions.getExecutionHistory(profile, "arn:exec");
    expect(invoke).toHaveBeenCalledWith("sfn_get_execution_history", {
      profile,
      executionArn: "arn:exec",
    });
  });
});
