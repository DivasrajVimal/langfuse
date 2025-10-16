import { ScoreDataType } from "@prisma/client";
import { ScoreRecordReadType } from "./definitions";
import { ScoreDomain, ScoreSourceType } from "../../domain/scores";
import { parseMetadataCHRecordToDomain } from "../utils/metadata_conversion";
import { decrypt } from "../../encryption";
import { env } from "../../env";

export type ScoreAggregation = {
  id: string;
  name: string;
  string_value: string | null;
  value: string;
  source: string;
  data_type: string;
  comment: string | null;
};

export const convertToScore = (row: ScoreRecordReadType): ScoreDomain => {
  // Decrypt sensitive fields before processing (if encryption is enabled)
  const decryptedComment = row.comment ? (env.LANGFUSE_ENCRYPT_SCORES === "true" ? decrypt(row.comment) : row.comment) : null;
  const decryptedMetadata = row.metadata ? Object.fromEntries(
    Object.entries(row.metadata).map(([key, value]) => [key, env.LANGFUSE_ENCRYPT_SCORES === "true" ? decrypt(value) : value])
  ) : {};
  
  return {
    id: row.id,
    timestamp: new Date(row.timestamp),
    projectId: row.project_id,
    environment: row.environment,
    traceId: row.trace_id ?? null,
    sessionId: row.session_id ?? null,
    observationId: row.observation_id ?? null,
    datasetRunId: row.dataset_run_id ?? null,
    name: row.name,
    value: row.value ?? null,
    source: row.source as ScoreSourceType,
    comment: decryptedComment,
    metadata: parseMetadataCHRecordToDomain(decryptedMetadata),
    authorUserId: row.author_user_id ?? null,
    configId: row.config_id ?? null,
    dataType: row.data_type as ScoreDataType,
    stringValue: row.string_value ?? null,
    queueId: row.queue_id ?? null,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
};

export const convertScoreAggregation = (row: ScoreAggregation) => {
  return {
    id: row.id,
    name: row.name,
    stringValue: row.string_value,
    value: Number(row.value),
    source: row.source as ScoreSourceType,
    dataType: row.data_type as ScoreDataType,
    comment: row.comment,
  };
};
