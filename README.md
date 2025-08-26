# NFT Metadata Refresh Tool

A tool for batch refreshing NFT metadata via OpenSea API with progress tracking and resume capability.

## Features

- **Batch Processing**: Refresh multiple NFTs sequentially
- **Rate Limiting**: Configurable delays to avoid API limits
- **Progress Tracking**: Save progress to JSON file
- **Resume Capability**: Continue from where you left off after interruption
- **Error Handling**: Automatic retry with exponential backoff
- **Multi-chain Support**: Ethereum, Base, and other supported chains

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```
Then edit `.env` and add your OpenSea API key:
```
API_KEY=your_actual_opensea_api_key_here
```

3. Configure your settings in `setting.json`:
```json
{
  "contractAddress": "0xYourContractAddress",
  "totalSupply": 1000,
  "delayMs": 2000,
  "maxRetries": 3,
  "batchSize": 10,
  "chain": "ethereum",
  "progressFile": "progress.json"
}
```

## Configuration

| Parameter | Description | Default |
|-----------|-------------|---------|
| `contractAddress` | NFT contract address | Required |
| `totalSupply` | Total number of NFTs to process | Required |
| `delayMs` | Delay between requests (milliseconds) | 2000 |
| `maxRetries` | Maximum retry attempts for failed requests | 3 |
| `batchSize` | Progress save frequency | 10 |
| `chain` | Blockchain network | "ethereum" |
| `progressFile` | Progress tracking file name | "progress.json" |

## Usage

Run the tool:
```bash
node index.js
```

### Sample Output
```
== Start processing 7762 NFT ==
✅ #1 (1/7762)
✅ #2 (2/7762)
✅ #3 (3/7762)
...
== Completed! ✅ 7760, ❌: 2 ==
```

## Progress Tracking

The tool automatically saves progress to a JSON file:
```json
{
  "completed": [1, 2, 3, ...],
  "failed": [
    {"tokenId": 42, "error": "error_log"}
  ]
}
```

## Interruption & Resume
- Run `node index.js` again to resume from the last checkpoint
- Already processed NFTs will be skipped automatically

## Error Handling

- Failed requests are automatically retried up to `maxRetries` times
- Permanent failures are logged with error details
- Progress is saved even if some requests fail
