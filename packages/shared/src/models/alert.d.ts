import { z } from 'zod';
/**
 * Alert data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 8.1, 8.5
 */
export declare const PriceAlertSchema: z.ZodObject<{
    alertId: z.ZodString;
    userId: z.ZodString;
    commodity: z.ZodString;
    targetPrice: z.ZodNumber;
    condition: z.ZodEnum<["above", "below"]>;
    markets: z.ZodArray<z.ZodString, "many">;
    isActive: z.ZodBoolean;
    deliveryMethods: z.ZodArray<z.ZodEnum<["sms", "voice", "push"]>, "many">;
    language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    createdAt: z.ZodDate;
    lastTriggered: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    createdAt: Date;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    targetPrice: number;
    alertId: string;
    condition: "above" | "below";
    markets: string[];
    isActive: boolean;
    deliveryMethods: ("push" | "sms" | "voice")[];
    lastTriggered?: Date | undefined;
}, {
    userId: string;
    createdAt: Date;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    targetPrice: number;
    alertId: string;
    condition: "above" | "below";
    markets: string[];
    isActive: boolean;
    deliveryMethods: ("push" | "sms" | "voice")[];
    lastTriggered?: Date | undefined;
}>;
export type PriceAlert = z.infer<typeof PriceAlertSchema>;
export declare const CreatePriceAlertSchema: z.ZodObject<Omit<{
    alertId: z.ZodString;
    userId: z.ZodString;
    commodity: z.ZodString;
    targetPrice: z.ZodNumber;
    condition: z.ZodEnum<["above", "below"]>;
    markets: z.ZodArray<z.ZodString, "many">;
    isActive: z.ZodBoolean;
    deliveryMethods: z.ZodArray<z.ZodEnum<["sms", "voice", "push"]>, "many">;
    language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    createdAt: z.ZodDate;
    lastTriggered: z.ZodOptional<z.ZodDate>;
}, "createdAt" | "alertId" | "lastTriggered">, "strip", z.ZodTypeAny, {
    userId: string;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    targetPrice: number;
    condition: "above" | "below";
    markets: string[];
    isActive: boolean;
    deliveryMethods: ("push" | "sms" | "voice")[];
}, {
    userId: string;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    targetPrice: number;
    condition: "above" | "below";
    markets: string[];
    isActive: boolean;
    deliveryMethods: ("push" | "sms" | "voice")[];
}>;
export type CreatePriceAlert = z.infer<typeof CreatePriceAlertSchema>;
export declare const TrendAlertSchema: z.ZodObject<{
    alertId: z.ZodString;
    commodity: z.ZodString;
    market: z.ZodString;
    priceChange: z.ZodNumber;
    percentageChange: z.ZodNumber;
    timeframe: z.ZodString;
    significance: z.ZodEnum<["minor", "moderate", "major"]>;
    affectedUsers: z.ZodArray<z.ZodString, "many">;
    generatedAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    commodity: string;
    market: string;
    generatedAt: Date;
    alertId: string;
    priceChange: number;
    percentageChange: number;
    timeframe: string;
    significance: "minor" | "moderate" | "major";
    affectedUsers: string[];
}, {
    commodity: string;
    market: string;
    generatedAt: Date;
    alertId: string;
    priceChange: number;
    percentageChange: number;
    timeframe: string;
    significance: "minor" | "moderate" | "major";
    affectedUsers: string[];
}>;
export type TrendAlert = z.infer<typeof TrendAlertSchema>;
export declare const NotificationSchema: z.ZodObject<{
    notificationId: z.ZodString;
    userId: z.ZodString;
    type: z.ZodEnum<["price_alert", "trend_alert", "system_message"]>;
    title: z.ZodString;
    message: z.ZodString;
    language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    deliveryMethod: z.ZodEnum<["sms", "voice", "push"]>;
    status: z.ZodEnum<["pending", "sent", "delivered", "failed"]>;
    createdAt: z.ZodDate;
    sentAt: z.ZodOptional<z.ZodDate>;
    deliveredAt: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    message: string;
    type: "price_alert" | "trend_alert" | "system_message";
    status: "pending" | "sent" | "delivered" | "failed";
    userId: string;
    createdAt: Date;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    notificationId: string;
    title: string;
    deliveryMethod: "push" | "sms" | "voice";
    sentAt?: Date | undefined;
    deliveredAt?: Date | undefined;
}, {
    message: string;
    type: "price_alert" | "trend_alert" | "system_message";
    status: "pending" | "sent" | "delivered" | "failed";
    userId: string;
    createdAt: Date;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    notificationId: string;
    title: string;
    deliveryMethod: "push" | "sms" | "voice";
    sentAt?: Date | undefined;
    deliveredAt?: Date | undefined;
}>;
export type Notification = z.infer<typeof NotificationSchema>;
//# sourceMappingURL=alert.d.ts.map