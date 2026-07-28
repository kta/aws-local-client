import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { ddb } from "./dynamodb";
import type {
  ConnectionProfile,
  CreateTableRequest,
  QueryRequest,
  ScanRequest,
} from "./types";
import type { DdbItem } from "../lib/ddbJson";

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

describe("api/dynamodb wire contract", () => {
  it("listTables calls ddb_list_tables with { profile }", async () => {
    await ddb.listTables(profile);
    expect(invoke).toHaveBeenCalledWith("ddb_list_tables", { profile });
  });

  it("describeTable calls ddb_describe_table with { profile, tableName }", async () => {
    await ddb.describeTable(profile, "T");
    expect(invoke).toHaveBeenCalledWith("ddb_describe_table", { profile, tableName: "T" });
  });

  it("scan calls ddb_scan with { profile, req }", async () => {
    const req = { tableName: "T" } as unknown as ScanRequest;
    await ddb.scan(profile, req);
    expect(invoke).toHaveBeenCalledWith("ddb_scan", { profile, req });
  });

  it("query calls ddb_query with { profile, req }", async () => {
    const req = { tableName: "T" } as unknown as QueryRequest;
    await ddb.query(profile, req);
    expect(invoke).toHaveBeenCalledWith("ddb_query", { profile, req });
  });

  it("putItem calls ddb_put_item with { profile, tableName, item }", async () => {
    const item = { id: { S: "1" } } as unknown as DdbItem;
    await ddb.putItem(profile, "T", item);
    expect(invoke).toHaveBeenCalledWith("ddb_put_item", { profile, tableName: "T", item });
  });

  it("deleteItem calls ddb_delete_item with { profile, tableName, key }", async () => {
    const key = { id: { S: "1" } } as unknown as DdbItem;
    await ddb.deleteItem(profile, "T", key);
    expect(invoke).toHaveBeenCalledWith("ddb_delete_item", { profile, tableName: "T", key });
  });

  it("createTable calls ddb_create_table with { profile, req }", async () => {
    const req = { tableName: "T" } as unknown as CreateTableRequest;
    await ddb.createTable(profile, req);
    expect(invoke).toHaveBeenCalledWith("ddb_create_table", { profile, req });
  });

  it("deleteTable calls ddb_delete_table with { profile, tableName }", async () => {
    await ddb.deleteTable(profile, "T");
    expect(invoke).toHaveBeenCalledWith("ddb_delete_table", { profile, tableName: "T" });
  });

  it("executeStatement without nextToken passes nextToken: undefined", async () => {
    await ddb.executeStatement(profile, "SELECT * FROM T");
    expect(invoke).toHaveBeenCalledWith("ddb_execute_statement", {
      profile,
      statement: "SELECT * FROM T",
      nextToken: undefined,
    });
  });

  it("executeStatement with nextToken passes it through", async () => {
    await ddb.executeStatement(profile, "SELECT * FROM T", "tok");
    expect(invoke).toHaveBeenCalledWith("ddb_execute_statement", {
      profile,
      statement: "SELECT * FROM T",
      nextToken: "tok",
    });
  });

  it("listBackups calls ddb_list_backups with { profile }", async () => {
    await ddb.listBackups(profile);
    expect(invoke).toHaveBeenCalledWith("ddb_list_backups", { profile });
  });

  it("createBackup calls ddb_create_backup with { profile, tableName, backupName }", async () => {
    await ddb.createBackup(profile, "T", "B");
    expect(invoke).toHaveBeenCalledWith("ddb_create_backup", {
      profile,
      tableName: "T",
      backupName: "B",
    });
  });

  it("deleteBackup calls ddb_delete_backup with { profile, backupArn }", async () => {
    await ddb.deleteBackup(profile, "arn:backup");
    expect(invoke).toHaveBeenCalledWith("ddb_delete_backup", { profile, backupArn: "arn:backup" });
  });

  it("restoreBackup calls ddb_restore_backup with { profile, backupArn, targetTableName }", async () => {
    await ddb.restoreBackup(profile, "arn:backup", "T2");
    expect(invoke).toHaveBeenCalledWith("ddb_restore_backup", {
      profile,
      backupArn: "arn:backup",
      targetTableName: "T2",
    });
  });
});
