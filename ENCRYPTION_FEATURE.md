# Encryption Feature for Sensitive Data

This feature adds optional encryption for sensitive fields in Langfuse traces, observations, and scores stored in ClickHouse.

## Overview

The encryption system provides:
- **Optional encryption** for sensitive fields (input, output, metadata) in ClickHouse
- **Environment-controlled** encryption via configuration flags
- **Backward compatibility** with existing unencrypted data
- **Automatic decryption** when displaying data in the UI

## Configuration

Add these environment variables to enable encryption:

```bash
# Enable encryption for specific entity types
LANGFUSE_ENCRYPT_TRACES=true
LANGFUSE_ENCRYPT_OBSERVATIONS=true  
LANGFUSE_ENCRYPT_SCORES=true

# Required: 64-character hex encryption key
ENCRYPTION_KEY=your_64_character_hex_key_here
```

Generate an encryption key:
```bash
openssl rand -hex 32
```

## Encrypted Fields

- **Traces**: `input`, `output`, `metadata` (each value in the Map)
- **Observations**: `input`, `output`, `metadata` (each value in the Map)  
- **Scores**: `comment`, `metadata` (each value in the Map)

## Implementation Details

- Uses existing AES-256-GCM encryption from `packages/shared/src/encryption`
- Encrypts data during ingestion in `worker/src/services/IngestionService`
- Decrypts data in converters when reading from ClickHouse
- Graceful fallback for encryption/decryption failures
- No performance impact when encryption is disabled

## Security Features

- **AES-256-GCM encryption** with authentication
- **Unique IVs** for each encryption operation
- **Authentication tags** for data integrity
- **Graceful fallback** on encryption failures
- **Legacy support** for unencrypted data

## Testing

The feature includes comprehensive test files:
- `test_langfuse_ingestion.py` - End-to-end encryption testing
- `test-encryption-flags.js` - Environment variable testing

## Migration

- **Backward Compatible**: Handles both encrypted and unencrypted data
- **Gradual Migration**: New data encrypted, existing data remains accessible
- **No Data Loss**: Encryption failures store original data
- **Zero Downtime**: Can be enabled/disabled without service restart
