import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { awsService } from '../services/awsService';
import Transcription from '../models/Transcription';

export const transcriptionController = {
    uploadAudio: async (req: Request, res: Response) => {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, error: 'No audio file provided' });
            }

            const fileKey = `audio/${uuidv4()}.wav`; // Force .wav extension for now, match frontend
            const jobName = `job-${uuidv4()}`;

            // 1. Upload to S3
            await awsService.uploadFileToS3(req.file.buffer, fileKey, req.file.mimetype);

            // 2. Create DB Record
            const transcription = await Transcription.create({
                jobName,
                fileKey,
                status: 'QUEUED'
            });

            // 3. Start Transcribe Job
            await awsService.startTranscriptionJob(jobName, fileKey);

            // 4. Update Status to IN_PROGRESS
            transcription.status = 'IN_PROGRESS';
            await transcription.save();

            res.status(200).json({
                success: true,
                data: {
                    jobId: jobName,
                    status: 'IN_PROGRESS'
                }
            });
        } catch (error: any) {
            console.error('[Transcription] Upload Error:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    getTranscriptionStatus: async (req: Request, res: Response) => {
        try {
            const { jobId } = req.params;
            const transcription = await Transcription.findOne({ jobName: jobId });

            if (!transcription) {
                return res.status(404).json({ success: false, error: 'Job not found' });
            }

            // If already completed or failed, return stored result
            if (transcription.status === 'COMPLETED' || transcription.status === 'FAILED') {
                return res.json({
                    success: true,
                    data: {
                        status: transcription.status,
                        transcript: transcription.transcriptText
                    }
                });
            }

            // If IN_PROGRESS or QUEUED, check AWS
            const jobStatus = await awsService.getTranscriptionJob(jobId);
            const awsStatus = jobStatus.TranscriptionJob?.TranscriptionJobStatus;

            if (awsStatus === 'COMPLETED') {
                // Fetch result
                const result = await awsService.getTranscriptFromS3(jobId);
                const transcriptText = result.results.transcripts[0]?.transcript || '';

                // Update DB
                transcription.status = 'COMPLETED';
                transcription.transcriptText = transcriptText;
                await transcription.save();

                return res.json({
                    success: true,
                    data: {
                        status: 'COMPLETED',
                        transcript: transcriptText
                    }
                });
            } else if (awsStatus === 'FAILED') {
                transcription.status = 'FAILED';
                await transcription.save();

                return res.json({
                    success: true,
                    data: { status: 'FAILED' }
                });
            }

            // Still in progress
            return res.json({
                success: true,
                data: { status: 'IN_PROGRESS' }
            });

        } catch (error: any) {
            console.error('[Transcription] Status Error:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
