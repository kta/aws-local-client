use aws_sdk_dynamodb::types::{
    AttributeDefinition, GlobalSecondaryIndex, KeySchemaElement, KeyType, Projection,
    ProjectionType, ScalarAttributeType,
};
use aws_sdk_dynamodb::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::attr::{item_to_json, json_to_attr, json_to_item};
use crate::connections::{make_client, ConnectionProfile};
use crate::error::{map_sdk_err, AppError};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KeyDef {
    pub name: String,
    pub key_type: String,
    pub attr_type: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IndexDetail {
    pub name: String,
    pub keys: Vec<KeyDef>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TableDetail {
    pub name: String,
    pub status: String,
    pub item_count: i64,
    pub size_bytes: i64,
    pub keys: Vec<KeyDef>,
    pub gsis: Vec<IndexDetail>,
    pub lsis: Vec<IndexDetail>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Filter {
    pub attr: String,
    pub op: String,
    pub value: Value,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanRequest {
    pub table_name: String,
    pub limit: i32,
    pub start_key: Option<Value>,
    pub filter: Option<Filter>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SkCondition {
    pub name: String,
    pub op: String,
    pub value: Value,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct QueryRequest {
    pub table_name: String,
    pub index_name: Option<String>,
    pub pk_name: String,
    pub pk_value: Value,
    pub sk: Option<SkCondition>,
    pub limit: i32,
    pub start_key: Option<Value>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PageResult {
    pub items: Vec<Value>,
    pub last_key: Option<Value>,
    pub count: i32,
    pub scanned_count: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PartiqlResult {
    pub items: Vec<Value>,
    pub next_token: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupSummary {
    pub backup_arn: String,
    pub backup_name: String,
    pub table_name: String,
    pub status: String,
    pub size_bytes: Option<i64>,
    /// RFC3339 timestamp of when the backup was created.
    pub created_at: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KeyAttr {
    pub name: String,
    pub attr_type: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GsiSpec {
    pub name: String,
    pub pk: KeyAttr,
    pub sk: Option<KeyAttr>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateTableRequest {
    pub table_name: String,
    pub pk: KeyAttr,
    pub sk: Option<KeyAttr>,
    pub gsis: Vec<GsiSpec>,
}

pub async fn list_tables(client: &Client) -> Result<Vec<String>, AppError> {
    let mut names = vec![];
    let mut start: Option<String> = None;
    loop {
        let out = client
            .list_tables()
            .set_exclusive_start_table_name(start.clone())
            .send()
            .await
            .map_err(map_sdk_err)?;
        names.extend(out.table_names().iter().cloned());
        start = out.last_evaluated_table_name().map(String::from);
        if start.is_none() {
            break;
        }
    }
    Ok(names)
}

pub async fn describe_table(client: &Client, name: &str) -> Result<TableDetail, AppError> {
    let out = client
        .describe_table()
        .table_name(name)
        .send()
        .await
        .map_err(map_sdk_err)?;
    let t = out
        .table()
        .ok_or_else(|| AppError::NotFound(format!("table {name} not found")))?;

    let attr_type = |attr_name: &str| -> String {
        t.attribute_definitions()
            .iter()
            .find(|d| d.attribute_name() == attr_name)
            .map(|d| d.attribute_type().as_str().to_string())
            .unwrap_or_else(|| "S".into())
    };
    let keys_of = |schema: &[KeySchemaElement]| -> Vec<KeyDef> {
        schema
            .iter()
            .map(|k| KeyDef {
                name: k.attribute_name().to_string(),
                key_type: k.key_type().as_str().to_string(),
                attr_type: attr_type(k.attribute_name()),
            })
            .collect()
    };

    Ok(TableDetail {
        name: t.table_name().unwrap_or(name).to_string(),
        status: t
            .table_status()
            .map(|s| s.as_str().to_string())
            .unwrap_or_default(),
        item_count: t.item_count().unwrap_or(0),
        size_bytes: t.table_size_bytes().unwrap_or(0),
        keys: keys_of(t.key_schema()),
        gsis: t
            .global_secondary_indexes()
            .iter()
            .map(|g| IndexDetail {
                name: g.index_name().unwrap_or_default().to_string(),
                keys: keys_of(g.key_schema()),
            })
            .collect(),
        lsis: t
            .local_secondary_indexes()
            .iter()
            .map(|l| IndexDetail {
                name: l.index_name().unwrap_or_default().to_string(),
                keys: keys_of(l.key_schema()),
            })
            .collect(),
    })
}

pub async fn scan(client: &Client, req: &ScanRequest) -> Result<PageResult, AppError> {
    let mut op = client.scan().table_name(&req.table_name).limit(req.limit);
    if let Some(f) = &req.filter {
        let av = json_to_attr(&f.value)?;
        let expr = match f.op.as_str() {
            "eq" => "#a = :v",
            "contains" => "contains(#a, :v)",
            other => return Err(AppError::Validation(format!("unknown filter op: {other}"))),
        };
        op = op
            .filter_expression(expr)
            .expression_attribute_names("#a", &f.attr)
            .expression_attribute_values(":v", av);
    }
    if let Some(k) = &req.start_key {
        op = op.set_exclusive_start_key(Some(json_to_item(k)?));
    }
    let out = op.send().await.map_err(map_sdk_err)?;
    Ok(PageResult {
        items: out.items().iter().map(item_to_json).collect(),
        last_key: out.last_evaluated_key().map(item_to_json),
        count: out.count(),
        scanned_count: out.scanned_count(),
    })
}

pub async fn query(client: &Client, req: &QueryRequest) -> Result<PageResult, AppError> {
    let mut expr = "#pk = :pk".to_string();
    let mut op = client
        .query()
        .table_name(&req.table_name)
        .limit(req.limit)
        .expression_attribute_names("#pk", &req.pk_name)
        .expression_attribute_values(":pk", json_to_attr(&req.pk_value)?);
    if let Some(idx) = &req.index_name {
        op = op.index_name(idx);
    }
    if let Some(sk) = &req.sk {
        let cond = match sk.op.as_str() {
            "eq" => "#sk = :sk",
            "begins_with" => "begins_with(#sk, :sk)",
            other => return Err(AppError::Validation(format!("unknown sk op: {other}"))),
        };
        expr = format!("{expr} AND {cond}");
        op = op
            .expression_attribute_names("#sk", &sk.name)
            .expression_attribute_values(":sk", json_to_attr(&sk.value)?);
    }
    if let Some(k) = &req.start_key {
        op = op.set_exclusive_start_key(Some(json_to_item(k)?));
    }
    let out = op
        .key_condition_expression(expr)
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(PageResult {
        items: out.items().iter().map(item_to_json).collect(),
        last_key: out.last_evaluated_key().map(item_to_json),
        count: out.count(),
        scanned_count: out.scanned_count(),
    })
}

pub async fn put_item(client: &Client, table: &str, item: &Value) -> Result<(), AppError> {
    client
        .put_item()
        .table_name(table)
        .set_item(Some(json_to_item(item)?))
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(())
}

pub async fn delete_item(client: &Client, table: &str, key: &Value) -> Result<(), AppError> {
    client
        .delete_item()
        .table_name(table)
        .set_key(Some(json_to_item(key)?))
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(())
}

fn scalar_type(s: &str) -> Result<ScalarAttributeType, AppError> {
    match s {
        "S" => Ok(ScalarAttributeType::S),
        "N" => Ok(ScalarAttributeType::N),
        "B" => Ok(ScalarAttributeType::B),
        other => Err(AppError::Validation(format!("unknown attr type: {other}"))),
    }
}

pub async fn create_table(client: &Client, req: &CreateTableRequest) -> Result<(), AppError> {
    let mut attr_defs: Vec<AttributeDefinition> = vec![];
    let push_attr = |k: &KeyAttr, defs: &mut Vec<AttributeDefinition>| -> Result<(), AppError> {
        if defs.iter().any(|d| d.attribute_name() == k.name) {
            return Ok(());
        }
        defs.push(
            AttributeDefinition::builder()
                .attribute_name(&k.name)
                .attribute_type(scalar_type(&k.attr_type)?)
                .build()
                .map_err(|e| AppError::Internal(e.to_string()))?,
        );
        Ok(())
    };

    let key_schema =
        |pk: &KeyAttr, sk: &Option<KeyAttr>| -> Result<Vec<KeySchemaElement>, AppError> {
            let mut ks = vec![KeySchemaElement::builder()
                .attribute_name(&pk.name)
                .key_type(KeyType::Hash)
                .build()
                .map_err(|e| AppError::Internal(e.to_string()))?];
            if let Some(sk) = sk {
                ks.push(
                    KeySchemaElement::builder()
                        .attribute_name(&sk.name)
                        .key_type(KeyType::Range)
                        .build()
                        .map_err(|e| AppError::Internal(e.to_string()))?,
                );
            }
            Ok(ks)
        };

    push_attr(&req.pk, &mut attr_defs)?;
    if let Some(sk) = &req.sk {
        push_attr(sk, &mut attr_defs)?;
    }
    for g in &req.gsis {
        push_attr(&g.pk, &mut attr_defs)?;
        if let Some(sk) = &g.sk {
            push_attr(sk, &mut attr_defs)?;
        }
    }

    let mut op = client
        .create_table()
        .table_name(&req.table_name)
        .set_attribute_definitions(Some(attr_defs))
        .set_key_schema(Some(key_schema(&req.pk, &req.sk)?))
        .billing_mode(aws_sdk_dynamodb::types::BillingMode::PayPerRequest);

    for g in &req.gsis {
        op = op.global_secondary_indexes(
            GlobalSecondaryIndex::builder()
                .index_name(&g.name)
                .set_key_schema(Some(key_schema(&g.pk, &g.sk)?))
                .projection(
                    Projection::builder()
                        .projection_type(ProjectionType::All)
                        .build(),
                )
                .build()
                .map_err(|e| AppError::Internal(e.to_string()))?,
        );
    }

    op.send().await.map_err(map_sdk_err)?;
    Ok(())
}

pub async fn delete_table(client: &Client, name: &str) -> Result<(), AppError> {
    client
        .delete_table()
        .table_name(name)
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(())
}

pub async fn execute_statement(
    client: &Client,
    statement: &str,
    next_token: Option<String>,
) -> Result<PartiqlResult, AppError> {
    let out = client
        .execute_statement()
        .statement(statement)
        .set_next_token(next_token)
        .send()
        .await
        .map_err(map_sdk_err)?;
    // Non-SELECT statements simply return no items; that is passed through as an
    // empty list. The wire format is always DynamoDB JSON.
    Ok(PartiqlResult {
        items: out.items().iter().map(item_to_json).collect(),
        next_token: out.next_token().map(String::from),
    })
}

pub async fn list_backups(client: &Client) -> Result<Vec<BackupSummary>, AppError> {
    use aws_sdk_dynamodb::primitives::DateTimeFormat;
    let out = client.list_backups().send().await.map_err(map_sdk_err)?;
    let summaries = out
        .backup_summaries()
        .iter()
        .map(|b| BackupSummary {
            backup_arn: b.backup_arn().unwrap_or_default().to_string(),
            backup_name: b.backup_name().unwrap_or_default().to_string(),
            table_name: b.table_name().unwrap_or_default().to_string(),
            status: b
                .backup_status()
                .map(|s| s.as_str().to_string())
                .unwrap_or_default(),
            size_bytes: b.backup_size_bytes(),
            created_at: b
                .backup_creation_date_time()
                .and_then(|dt| dt.fmt(DateTimeFormat::DateTime).ok()),
        })
        .collect();
    Ok(summaries)
}

pub async fn create_backup(
    client: &Client,
    table_name: &str,
    backup_name: &str,
) -> Result<(), AppError> {
    client
        .create_backup()
        .table_name(table_name)
        .backup_name(backup_name)
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(())
}

pub async fn delete_backup(client: &Client, backup_arn: &str) -> Result<(), AppError> {
    client
        .delete_backup()
        .backup_arn(backup_arn)
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(())
}

pub async fn restore_backup(
    client: &Client,
    backup_arn: &str,
    target_table_name: &str,
) -> Result<(), AppError> {
    client
        .restore_table_from_backup()
        .backup_arn(backup_arn)
        .target_table_name(target_table_name)
        .send()
        .await
        .map_err(map_sdk_err)?;
    Ok(())
}

// ---- Tauri commands ----

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_list_tables(profile: ConnectionProfile) -> Result<Vec<String>, AppError> {
    list_tables(&make_client(&profile)).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_describe_table(
    profile: ConnectionProfile,
    table_name: String,
) -> Result<TableDetail, AppError> {
    describe_table(&make_client(&profile), &table_name).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_scan(
    profile: ConnectionProfile,
    req: ScanRequest,
) -> Result<PageResult, AppError> {
    scan(&make_client(&profile), &req).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_query(
    profile: ConnectionProfile,
    req: QueryRequest,
) -> Result<PageResult, AppError> {
    query(&make_client(&profile), &req).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_put_item(
    profile: ConnectionProfile,
    table_name: String,
    item: Value,
) -> Result<(), AppError> {
    put_item(&make_client(&profile), &table_name, &item).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_delete_item(
    profile: ConnectionProfile,
    table_name: String,
    key: Value,
) -> Result<(), AppError> {
    delete_item(&make_client(&profile), &table_name, &key).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_create_table(
    profile: ConnectionProfile,
    req: CreateTableRequest,
) -> Result<(), AppError> {
    create_table(&make_client(&profile), &req).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_delete_table(
    profile: ConnectionProfile,
    table_name: String,
) -> Result<(), AppError> {
    delete_table(&make_client(&profile), &table_name).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_execute_statement(
    profile: ConnectionProfile,
    statement: String,
    next_token: Option<String>,
) -> Result<PartiqlResult, AppError> {
    execute_statement(&make_client(&profile), &statement, next_token).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_list_backups(profile: ConnectionProfile) -> Result<Vec<BackupSummary>, AppError> {
    list_backups(&make_client(&profile)).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_create_backup(
    profile: ConnectionProfile,
    table_name: String,
    backup_name: String,
) -> Result<(), AppError> {
    create_backup(&make_client(&profile), &table_name, &backup_name).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_delete_backup(
    profile: ConnectionProfile,
    backup_arn: String,
) -> Result<(), AppError> {
    delete_backup(&make_client(&profile), &backup_arn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn ddb_restore_backup(
    profile: ConnectionProfile,
    backup_arn: String,
    target_table_name: String,
) -> Result<(), AppError> {
    restore_backup(&make_client(&profile), &backup_arn, &target_table_name).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn partiql_result_serializes_camel_case() {
        let r = PartiqlResult {
            items: vec![json!({"pk": {"S": "a"}})],
            next_token: Some("tok".into()),
        };
        let v = serde_json::to_value(&r).unwrap();
        assert_eq!(v["items"][0]["pk"]["S"], "a");
        assert_eq!(v["nextToken"], "tok");
    }

    #[test]
    fn partiql_result_omits_next_token_when_none() {
        let r = PartiqlResult {
            items: vec![],
            next_token: None,
        };
        let v = serde_json::to_value(&r).unwrap();
        assert!(v["items"].as_array().unwrap().is_empty());
        assert_eq!(v["nextToken"], serde_json::Value::Null);
    }

    #[test]
    fn backup_summary_serializes_camel_case() {
        let b = BackupSummary {
            backup_arn: "arn:aws:dynamodb:...:backup/x".into(),
            backup_name: "nightly".into(),
            table_name: "users".into(),
            status: "AVAILABLE".into(),
            size_bytes: Some(1024),
            created_at: Some("2026-07-14T00:00:00Z".into()),
        };
        let v = serde_json::to_value(&b).unwrap();
        assert_eq!(v["backupArn"], "arn:aws:dynamodb:...:backup/x");
        assert_eq!(v["backupName"], "nightly");
        assert_eq!(v["tableName"], "users");
        assert_eq!(v["status"], "AVAILABLE");
        assert_eq!(v["sizeBytes"], 1024);
        assert_eq!(v["createdAt"], "2026-07-14T00:00:00Z");
    }

    #[test]
    fn backup_summary_omits_optionals_when_none() {
        let b = BackupSummary {
            backup_arn: "arn".into(),
            backup_name: "b".into(),
            table_name: "t".into(),
            status: "CREATING".into(),
            size_bytes: None,
            created_at: None,
        };
        let v = serde_json::to_value(&b).unwrap();
        assert!(v["sizeBytes"].is_null());
        assert!(v["createdAt"].is_null());
    }

    #[test]
    fn scalar_type_maps_known_types() {
        assert_eq!(scalar_type("S").unwrap().as_str(), "S");
        assert_eq!(scalar_type("N").unwrap().as_str(), "N");
        assert_eq!(scalar_type("B").unwrap().as_str(), "B");
    }

    #[test]
    fn scalar_type_rejects_unknown_type() {
        let err = scalar_type("X").unwrap_err();
        match err {
            AppError::Validation(m) => assert!(m.contains("unknown attr type: X")),
            other => panic!("expected Validation, got {other:?}"),
        }
    }

    #[test]
    fn key_def_serializes_camel_case() {
        let k = KeyDef {
            name: "pk".into(),
            key_type: "HASH".into(),
            attr_type: "S".into(),
        };
        let v = serde_json::to_value(&k).unwrap();
        assert_eq!(v["name"], "pk");
        assert_eq!(v["keyType"], "HASH");
        assert_eq!(v["attrType"], "S");
    }

    #[test]
    fn index_detail_serializes_camel_case() {
        let idx = IndexDetail {
            name: "gsi1".into(),
            keys: vec![KeyDef {
                name: "gpk".into(),
                key_type: "HASH".into(),
                attr_type: "N".into(),
            }],
        };
        let v = serde_json::to_value(&idx).unwrap();
        assert_eq!(v["name"], "gsi1");
        assert_eq!(v["keys"][0]["name"], "gpk");
        assert_eq!(v["keys"][0]["keyType"], "HASH");
        assert_eq!(v["keys"][0]["attrType"], "N");
    }

    #[test]
    fn table_detail_serializes_camel_case() {
        let t = TableDetail {
            name: "users".into(),
            status: "ACTIVE".into(),
            item_count: 42,
            size_bytes: 8192,
            keys: vec![KeyDef {
                name: "id".into(),
                key_type: "HASH".into(),
                attr_type: "S".into(),
            }],
            gsis: vec![IndexDetail {
                name: "by-email".into(),
                keys: vec![],
            }],
            lsis: vec![],
        };
        let v = serde_json::to_value(&t).unwrap();
        assert_eq!(v["name"], "users");
        assert_eq!(v["status"], "ACTIVE");
        assert_eq!(v["itemCount"], 42);
        assert_eq!(v["sizeBytes"], 8192);
        assert_eq!(v["keys"][0]["name"], "id");
        assert_eq!(v["gsis"][0]["name"], "by-email");
        assert!(v["lsis"].as_array().unwrap().is_empty());
    }

    #[test]
    fn page_result_serializes_camel_case() {
        let r = PageResult {
            items: vec![json!({"pk": {"S": "a"}})],
            last_key: Some(json!({"pk": {"S": "a"}})),
            count: 1,
            scanned_count: 5,
        };
        let v = serde_json::to_value(&r).unwrap();
        assert_eq!(v["items"][0]["pk"]["S"], "a");
        assert_eq!(v["lastKey"]["pk"]["S"], "a");
        assert_eq!(v["count"], 1);
        assert_eq!(v["scannedCount"], 5);
    }

    #[test]
    fn page_result_last_key_null_when_none() {
        let r = PageResult {
            items: vec![],
            last_key: None,
            count: 0,
            scanned_count: 0,
        };
        let v = serde_json::to_value(&r).unwrap();
        assert!(v["lastKey"].is_null());
        assert!(v["items"].as_array().unwrap().is_empty());
    }

    #[test]
    fn scan_request_deserializes_camel_case() {
        let req: ScanRequest = serde_json::from_value(json!({
            "tableName": "users",
            "limit": 25,
            "startKey": {"pk": {"S": "a"}},
            "filter": {"attr": "name", "op": "eq", "value": {"S": "bob"}}
        }))
        .unwrap();
        assert_eq!(req.table_name, "users");
        assert_eq!(req.limit, 25);
        assert!(req.start_key.is_some());
        let f = req.filter.unwrap();
        assert_eq!(f.attr, "name");
        assert_eq!(f.op, "eq");
        assert_eq!(f.value["S"], "bob");
    }

    #[test]
    fn scan_request_optional_fields_default_to_none() {
        let req: ScanRequest = serde_json::from_value(json!({
            "tableName": "users",
            "limit": 10
        }))
        .unwrap();
        assert!(req.start_key.is_none());
        assert!(req.filter.is_none());
    }

    #[test]
    fn query_request_deserializes_camel_case() {
        let req: QueryRequest = serde_json::from_value(json!({
            "tableName": "events",
            "indexName": "by-date",
            "pkName": "userId",
            "pkValue": {"S": "u1"},
            "sk": {"name": "ts", "op": "begins_with", "value": {"S": "2026"}},
            "limit": 50,
            "startKey": null
        }))
        .unwrap();
        assert_eq!(req.table_name, "events");
        assert_eq!(req.index_name.as_deref(), Some("by-date"));
        assert_eq!(req.pk_name, "userId");
        assert_eq!(req.pk_value["S"], "u1");
        let sk = req.sk.unwrap();
        assert_eq!(sk.name, "ts");
        assert_eq!(sk.op, "begins_with");
        assert_eq!(sk.value["S"], "2026");
        assert_eq!(req.limit, 50);
        assert!(req.start_key.is_none());
    }

    #[test]
    fn create_table_request_deserializes_with_gsis() {
        let req: CreateTableRequest = serde_json::from_value(json!({
            "tableName": "orders",
            "pk": {"name": "id", "attrType": "S"},
            "sk": {"name": "ts", "attrType": "N"},
            "gsis": [
                {"name": "by-user", "pk": {"name": "userId", "attrType": "S"}, "sk": null}
            ]
        }))
        .unwrap();
        assert_eq!(req.table_name, "orders");
        assert_eq!(req.pk.name, "id");
        assert_eq!(req.pk.attr_type, "S");
        let sk = req.sk.unwrap();
        assert_eq!(sk.name, "ts");
        assert_eq!(sk.attr_type, "N");
        assert_eq!(req.gsis.len(), 1);
        assert_eq!(req.gsis[0].name, "by-user");
        assert_eq!(req.gsis[0].pk.name, "userId");
        assert!(req.gsis[0].sk.is_none());
    }

    #[test]
    fn create_table_request_deserializes_without_sk_or_gsis() {
        let req: CreateTableRequest = serde_json::from_value(json!({
            "tableName": "simple",
            "pk": {"name": "id", "attrType": "S"},
            "sk": null,
            "gsis": []
        }))
        .unwrap();
        assert_eq!(req.table_name, "simple");
        assert!(req.sk.is_none());
        assert!(req.gsis.is_empty());
    }
}
