import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { TranscribeClient, StartTranscriptionJobCommand, GetTranscriptionJobCommand, LanguageCode, MediaFormat } from '@aws-sdk/client-transcribe';
import { config } from '../config/index';
import { Readable } from 'stream';

const s3Client = new S3Client({
    region: config.aws.region,
    credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey
    }
});

const transcribeClient = new TranscribeClient({
    region: config.aws.region,
    credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey
    }
});

export const awsService = {
    uploadFileToS3: async (fileBuffer: Buffer, key: string, mimetype: string) => {
        const command = new PutObjectCommand({
            Bucket: config.aws.s3Bucket,
            Key: key,
            Body: fileBuffer,
            ContentType: mimetype
        });
        return s3Client.send(command);
    },

    startTranscriptionJob: async (jobName: string, fileKey: string, languageCode: string = 'en-IN') => {
        // Generate a signed URL for the media file, or use s3:// URI if bucket is accessible
        // Using s3:// URI is standard for Transcribe if bucket is in same region
        const mediaUri = `s3://${config.aws.s3Bucket}/${fileKey}`;

        const command = new StartTranscriptionJobCommand({
            TranscriptionJobName: jobName,
            LanguageCode: languageCode as LanguageCode,
            MediaFormat: 'wav' as MediaFormat, // Assuming wav from frontend, strictly.
            Media: {
                MediaFileUri: mediaUri
            },
            OutputBucketName: config.aws.s3Bucket, // Store result in same bucket
            OutputKey: `transcripts/${jobName}.json` // Organize transcripts
        });
        return transcribeClient.send(command);
    },

    getTranscriptionJob: async (jobName: string) => {
        const command = new GetTranscriptionJobCommand({
            TranscriptionJobName: jobName
        });
        return transcribeClient.send(command);
    },

    getTranscriptFromS3: async (jobName: string) => {
        const key = `transcripts/${jobName}.json`;
        const command = new GetObjectCommand({
            Bucket: config.aws.s3Bucket,
            Key: key
        });

        const response = await s3Client.send(command);
        if (!response.Body) {
            throw new Error('No body in response');
        }

        const stream = response.Body as Readable;
        const chunks: Buffer[] = [];
        for await (const chunk of stream) {
            chunks.push(Buffer.from(chunk));
        }
        const jsonString = Buffer.concat(chunks).toString('utf-8');
        return JSON.parse(jsonString);
    }
};
