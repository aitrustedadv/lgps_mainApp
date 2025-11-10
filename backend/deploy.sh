#!/bin/bash
set -e  # Exit immediately if any command fails

echo "🧹 Cleaning old build files..."
rm -rf .aws-sam
rm -f samconfig.toml

echo "🗑️ Deleting old CloudFormation stack: StudentsAPI"
aws cloudformation delete-stack --stack-name StudentsAPI

echo -n "⏳ Waiting 40 seconds for stack deletion"
for i in {1..40}; do
  echo -n "."
  sleep 1
done
echo ""

echo "🔧 Building SAM application..."
sam build

echo "🚀 Deploying SAM stack: StudentsAPI"
sam deploy \
  --stack-name StudentsAPI \
  --s3-bucket lifetime-gps-sam-deploy \
  --region ap-southeast-2 \
  --capabilities CAPABILITY_IAM \
  --no-confirm-changeset \
  --resolve-image-repos

echo "✅ Deployment completed successfully!"
