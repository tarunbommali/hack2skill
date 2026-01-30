import mongoose from 'mongoose';
import { config } from '../config/index';

export const connectDatabase = async (): Promise<void> => {
    try {
        const conn = await mongoose.connect(config.database.uri);
        console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    } catch (error: any) {
        console.error(`[Database] Error: ${error.message}`);
        process.exit(1);
    }
};
