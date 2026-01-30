import mongoose, { Document, Schema } from 'mongoose';

export interface ITranscription extends Document {
    jobName: string;
    fileKey: string;
    status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
    transcriptText: string;
    languageCode: string;
    createdAt: Date;
    updatedAt: Date;
}

const TranscriptionSchema: Schema = new Schema(
    {
        jobName: { type: String, required: true, unique: true },
        fileKey: { type: String, required: true },
        status: {
            type: String,
            required: true,
            enum: ['QUEUED', 'IN_PROGRESS', 'COMPLETED', 'FAILED'],
            default: 'QUEUED'
        },
        transcriptText: { type: String, default: '' },
        languageCode: { type: String, default: 'en-IN' }
    },
    { timestamps: true }
);

export default mongoose.model<ITranscription>('Transcription', TranscriptionSchema);
