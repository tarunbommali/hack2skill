import { S3Client, CreateBucketCommand, HeadBucketCommand } from '@aws-sdk/client-s3';
import { config } from '../src/config/index';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '../../../.env') });

const s3Client = new S3Client({
    region: process.env.AWS_REGION || 'ap-south-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
    }
});

async function initAWS() {
    const bucketName = process.env.S3_BUCKET || 'mandi-voice-assets';
    console.log(`[AWS Init] Checking S3 Bucket: ${bucketName}...`);

    try {
        // Check if bucket exists
        try {
            await s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));
            console.log(`[AWS Init] ✅ Bucket '${bucketName}' already exists.`);
        } catch (error: any) {
            if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
                // Create bucket
                console.log(`[AWS Init] Bucket not found. Creating '${bucketName}'...`);
                await s3Client.send(new CreateBucketCommand({
                    Bucket: bucketName,
                    CreateBucketConfiguration: {
                        LocationConstraint: process.env.AWS_REGION || 'ap-south-1'
                    }
                }));
                console.log(`[AWS Init] ✅ Bucket '${bucketName}' created successfully.`);
            } else if (error.$metadata?.httpStatusCode === 403) {
                console.error(`[AWS Init] ❌ Access Denied accessing bucket '${bucketName}'. You might not have permission or it belongs to another account.`);
                process.exit(1);
            } else {
                throw error;
            }
        }
    } catch (error: any) {
        console.error('[AWS Init] ❌ Error initializing AWS resources:', error.message);
        process.exit(1);
    }
}

initAWS().then(() => {
    console.log('[AWS Init] Setup complete.');
});
