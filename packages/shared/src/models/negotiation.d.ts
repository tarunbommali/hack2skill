import { z } from 'zod';
/**
 * Negotiation data models for the Multilingual Mandi AI Platform
 * Validates: Requirements 4.1, 4.2, 4.4, 4.6
 */
export declare const NegotiationStrategySchema: z.ZodObject<{
    strategyId: z.ZodString;
    culturalContext: z.ZodString;
    openingOffer: z.ZodNumber;
    minimumAcceptable: z.ZodNumber;
    maxCounterOffers: z.ZodNumber;
    tactics: z.ZodArray<z.ZodString, "many">;
    phrases: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>;
    riskAssessment: z.ZodEnum<["low", "medium", "high"]>;
}, "strip", z.ZodTypeAny, {
    strategyId: string;
    culturalContext: string;
    openingOffer: number;
    minimumAcceptable: number;
    maxCounterOffers: number;
    tactics: string[];
    phrases: Record<string, string[]>;
    riskAssessment: "low" | "medium" | "high";
}, {
    strategyId: string;
    culturalContext: string;
    openingOffer: number;
    minimumAcceptable: number;
    maxCounterOffers: number;
    tactics: string[];
    phrases: Record<string, string[]>;
    riskAssessment: "low" | "medium" | "high";
}>;
export type NegotiationStrategy = z.infer<typeof NegotiationStrategySchema>;
export declare const NegotiationMessageSchema: z.ZodObject<{
    messageId: z.ZodString;
    timestamp: z.ZodDate;
    speaker: z.ZodEnum<["user", "buyer", "system"]>;
    content: z.ZodString;
    language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    messageType: z.ZodEnum<["offer", "counter_offer", "acceptance", "rejection", "advice", "warning"]>;
}, "strip", z.ZodTypeAny, {
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    messageId: string;
    timestamp: Date;
    speaker: "buyer" | "user" | "system";
    content: string;
    messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
}, {
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    messageId: string;
    timestamp: Date;
    speaker: "buyer" | "user" | "system";
    content: string;
    messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
}>;
export type NegotiationMessage = z.infer<typeof NegotiationMessageSchema>;
export declare const NegotiationSessionSchema: z.ZodObject<{
    sessionId: z.ZodString;
    userId: z.ZodString;
    commodity: z.ZodString;
    quantity: z.ZodNumber;
    targetPrice: z.ZodNumber;
    currentOffer: z.ZodNumber;
    strategy: z.ZodObject<{
        strategyId: z.ZodString;
        culturalContext: z.ZodString;
        openingOffer: z.ZodNumber;
        minimumAcceptable: z.ZodNumber;
        maxCounterOffers: z.ZodNumber;
        tactics: z.ZodArray<z.ZodString, "many">;
        phrases: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>;
        riskAssessment: z.ZodEnum<["low", "medium", "high"]>;
    }, "strip", z.ZodTypeAny, {
        strategyId: string;
        culturalContext: string;
        openingOffer: number;
        minimumAcceptable: number;
        maxCounterOffers: number;
        tactics: string[];
        phrases: Record<string, string[]>;
        riskAssessment: "low" | "medium" | "high";
    }, {
        strategyId: string;
        culturalContext: string;
        openingOffer: number;
        minimumAcceptable: number;
        maxCounterOffers: number;
        tactics: string[];
        phrases: Record<string, string[]>;
        riskAssessment: "low" | "medium" | "high";
    }>;
    culturalContext: z.ZodString;
    language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    messages: z.ZodArray<z.ZodObject<{
        messageId: z.ZodString;
        timestamp: z.ZodDate;
        speaker: z.ZodEnum<["user", "buyer", "system"]>;
        content: z.ZodString;
        language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
        messageType: z.ZodEnum<["offer", "counter_offer", "acceptance", "rejection", "advice", "warning"]>;
    }, "strip", z.ZodTypeAny, {
        language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
        messageId: string;
        timestamp: Date;
        speaker: "buyer" | "user" | "system";
        content: string;
        messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
    }, {
        language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
        messageId: string;
        timestamp: Date;
        speaker: "buyer" | "user" | "system";
        content: string;
        messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
    }>, "many">;
    status: z.ZodEnum<["active", "completed", "abandoned"]>;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    status: "active" | "completed" | "abandoned";
    userId: string;
    createdAt: Date;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    quantity: number;
    culturalContext: string;
    sessionId: string;
    targetPrice: number;
    currentOffer: number;
    strategy: {
        strategyId: string;
        culturalContext: string;
        openingOffer: number;
        minimumAcceptable: number;
        maxCounterOffers: number;
        tactics: string[];
        phrases: Record<string, string[]>;
        riskAssessment: "low" | "medium" | "high";
    };
    messages: {
        language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
        messageId: string;
        timestamp: Date;
        speaker: "buyer" | "user" | "system";
        content: string;
        messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
    }[];
    updatedAt: Date;
}, {
    status: "active" | "completed" | "abandoned";
    userId: string;
    createdAt: Date;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    quantity: number;
    culturalContext: string;
    sessionId: string;
    targetPrice: number;
    currentOffer: number;
    strategy: {
        strategyId: string;
        culturalContext: string;
        openingOffer: number;
        minimumAcceptable: number;
        maxCounterOffers: number;
        tactics: string[];
        phrases: Record<string, string[]>;
        riskAssessment: "low" | "medium" | "high";
    };
    messages: {
        language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
        messageId: string;
        timestamp: Date;
        speaker: "buyer" | "user" | "system";
        content: string;
        messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
    }[];
    updatedAt: Date;
}>;
export type NegotiationSession = z.infer<typeof NegotiationSessionSchema>;
export declare const CreateNegotiationSessionSchema: z.ZodObject<Omit<{
    sessionId: z.ZodString;
    userId: z.ZodString;
    commodity: z.ZodString;
    quantity: z.ZodNumber;
    targetPrice: z.ZodNumber;
    currentOffer: z.ZodNumber;
    strategy: z.ZodObject<{
        strategyId: z.ZodString;
        culturalContext: z.ZodString;
        openingOffer: z.ZodNumber;
        minimumAcceptable: z.ZodNumber;
        maxCounterOffers: z.ZodNumber;
        tactics: z.ZodArray<z.ZodString, "many">;
        phrases: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString, "many">>;
        riskAssessment: z.ZodEnum<["low", "medium", "high"]>;
    }, "strip", z.ZodTypeAny, {
        strategyId: string;
        culturalContext: string;
        openingOffer: number;
        minimumAcceptable: number;
        maxCounterOffers: number;
        tactics: string[];
        phrases: Record<string, string[]>;
        riskAssessment: "low" | "medium" | "high";
    }, {
        strategyId: string;
        culturalContext: string;
        openingOffer: number;
        minimumAcceptable: number;
        maxCounterOffers: number;
        tactics: string[];
        phrases: Record<string, string[]>;
        riskAssessment: "low" | "medium" | "high";
    }>;
    culturalContext: z.ZodString;
    language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    messages: z.ZodArray<z.ZodObject<{
        messageId: z.ZodString;
        timestamp: z.ZodDate;
        speaker: z.ZodEnum<["user", "buyer", "system"]>;
        content: z.ZodString;
        language: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
        messageType: z.ZodEnum<["offer", "counter_offer", "acceptance", "rejection", "advice", "warning"]>;
    }, "strip", z.ZodTypeAny, {
        language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
        messageId: string;
        timestamp: Date;
        speaker: "buyer" | "user" | "system";
        content: string;
        messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
    }, {
        language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
        messageId: string;
        timestamp: Date;
        speaker: "buyer" | "user" | "system";
        content: string;
        messageType: "warning" | "offer" | "counter_offer" | "acceptance" | "rejection" | "advice";
    }>, "many">;
    status: z.ZodEnum<["active", "completed", "abandoned"]>;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
}, "status" | "createdAt" | "sessionId" | "strategy" | "messages" | "updatedAt">, "strip", z.ZodTypeAny, {
    userId: string;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    quantity: number;
    culturalContext: string;
    targetPrice: number;
    currentOffer: number;
}, {
    userId: string;
    language: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    commodity: string;
    quantity: number;
    culturalContext: string;
    targetPrice: number;
    currentOffer: number;
}>;
export type CreateNegotiationSession = z.infer<typeof CreateNegotiationSessionSchema>;
//# sourceMappingURL=negotiation.d.ts.map