#!/bin/bash
# Initialize LocalStack S3 bucket for development
# Run after docker compose up

echo "Waiting for LocalStack to be ready..."
until curl -s http://localhost:4566/_localstack/health | grep -q '"s3": "available"'; do
  sleep 2
done

echo "Creating S3 bucket..."
aws --endpoint-url=http://localhost:4566 \
  s3 mb s3://hardware-store-assets \
  --region us-east-1 2>/dev/null || true

echo "Setting bucket CORS policy..."
aws --endpoint-url=http://localhost:4566 \
  s3api put-bucket-cors \
  --bucket hardware-store-assets \
  --cors-configuration '{
    "CORSRules": [
      {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
        "AllowedOrigins": ["http://localhost:*"],
        "ExposeHeaders": ["ETag"]
      }
    ]
  }' \
  --region us-east-1

echo "✓ LocalStack S3 initialized successfully"
