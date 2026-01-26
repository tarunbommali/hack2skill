import { z } from 'zod';
/**
 * User Profile data model for the Multilingual Mandi AI Platform
 * Validates: Requirements 7.2, 7.4
 */
export declare const LocationSchema: z.ZodObject<{
    state: z.ZodString;
    district: z.ZodString;
    nearestMandi: z.ZodString;
}, "strip", z.ZodTypeAny, {
    state: string;
    district: string;
    nearestMandi: string;
}, {
    state: string;
    district: string;
    nearestMandi: string;
}>;
export declare const UserProfileSchema: z.ZodObject<{
    userId: z.ZodString;
    phoneNumber: z.ZodString;
    preferredLanguage: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    location: z.ZodObject<{
        state: z.ZodString;
        district: z.ZodString;
        nearestMandi: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        state: string;
        district: string;
        nearestMandi: string;
    }, {
        state: string;
        district: string;
        nearestMandi: string;
    }>;
    primaryCommodities: z.ZodArray<z.ZodString, "many">;
    userType: z.ZodEnum<["farmer", "vendor", "trader", "buyer"]>;
    createdAt: z.ZodDate;
    lastActive: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    userId: string;
    phoneNumber: string;
    preferredLanguage: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    location: {
        state: string;
        district: string;
        nearestMandi: string;
    };
    primaryCommodities: string[];
    userType: "farmer" | "vendor" | "trader" | "buyer";
    createdAt: Date;
    lastActive: Date;
}, {
    userId: string;
    phoneNumber: string;
    preferredLanguage: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    location: {
        state: string;
        district: string;
        nearestMandi: string;
    };
    primaryCommodities: string[];
    userType: "farmer" | "vendor" | "trader" | "buyer";
    createdAt: Date;
    lastActive: Date;
}>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export declare const CreateUserProfileSchema: z.ZodObject<Omit<{
    userId: z.ZodString;
    phoneNumber: z.ZodString;
    preferredLanguage: z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>;
    location: z.ZodObject<{
        state: z.ZodString;
        district: z.ZodString;
        nearestMandi: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        state: string;
        district: string;
        nearestMandi: string;
    }, {
        state: string;
        district: string;
        nearestMandi: string;
    }>;
    primaryCommodities: z.ZodArray<z.ZodString, "many">;
    userType: z.ZodEnum<["farmer", "vendor", "trader", "buyer"]>;
    createdAt: z.ZodDate;
    lastActive: z.ZodDate;
}, "userId" | "createdAt" | "lastActive">, "strip", z.ZodTypeAny, {
    phoneNumber: string;
    preferredLanguage: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    location: {
        state: string;
        district: string;
        nearestMandi: string;
    };
    primaryCommodities: string[];
    userType: "farmer" | "vendor" | "trader" | "buyer";
}, {
    phoneNumber: string;
    preferredLanguage: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english";
    location: {
        state: string;
        district: string;
        nearestMandi: string;
    };
    primaryCommodities: string[];
    userType: "farmer" | "vendor" | "trader" | "buyer";
}>;
export type CreateUserProfile = z.infer<typeof CreateUserProfileSchema>;
export declare const UpdateUserProfileSchema: z.ZodObject<Omit<{
    userId: z.ZodOptional<z.ZodString>;
    phoneNumber: z.ZodOptional<z.ZodString>;
    preferredLanguage: z.ZodOptional<z.ZodEnum<["telugu", "hindi", "tamil", "marathi", "gujarati", "english"]>>;
    location: z.ZodOptional<z.ZodObject<{
        state: z.ZodString;
        district: z.ZodString;
        nearestMandi: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        state: string;
        district: string;
        nearestMandi: string;
    }, {
        state: string;
        district: string;
        nearestMandi: string;
    }>>;
    primaryCommodities: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    userType: z.ZodOptional<z.ZodEnum<["farmer", "vendor", "trader", "buyer"]>>;
    createdAt: z.ZodOptional<z.ZodDate>;
    lastActive: z.ZodOptional<z.ZodDate>;
}, "userId" | "createdAt">, "strip", z.ZodTypeAny, {
    phoneNumber?: string | undefined;
    preferredLanguage?: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english" | undefined;
    location?: {
        state: string;
        district: string;
        nearestMandi: string;
    } | undefined;
    primaryCommodities?: string[] | undefined;
    userType?: "farmer" | "vendor" | "trader" | "buyer" | undefined;
    lastActive?: Date | undefined;
}, {
    phoneNumber?: string | undefined;
    preferredLanguage?: "telugu" | "hindi" | "tamil" | "marathi" | "gujarati" | "english" | undefined;
    location?: {
        state: string;
        district: string;
        nearestMandi: string;
    } | undefined;
    primaryCommodities?: string[] | undefined;
    userType?: "farmer" | "vendor" | "trader" | "buyer" | undefined;
    lastActive?: Date | undefined;
}>;
export type UpdateUserProfile = z.infer<typeof UpdateUserProfileSchema>;
//# sourceMappingURL=user.d.ts.map