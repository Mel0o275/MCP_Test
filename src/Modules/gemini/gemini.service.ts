
import { Injectable } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GeminiService {
    private readonly ai: GoogleGenAI;

    constructor(private readonly configService: ConfigService) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');

        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is missing');
        }

        this.ai = new GoogleGenAI({ apiKey });
    }

    async generateResponse(message: string): Promise<string> {
        const response = await this.ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: message,
        });

        return response.text ?? '';
    }

    async generateWithTools(message: string) {
        const response = await this.ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: message,
            config: {
                tools: [
                    {
                        functionDeclarations: [
                            {
                                name: 'find-order',
                                description:
                                    'Find an order belonging to the authenticated user using its order ID.',
                                parameters: {
                                    type: Type.OBJECT,
                                    properties: {
                                        orderId: {
                                            type: Type.STRING,
                                            description: 'The order document ID',
                                        },
                                    },
                                    required: ['orderId'],
                                },
                            },
                            {
                                name: 'track-my-order',
                                description:
                                    'Get the status and estimated delivery date of an order belonging to the authenticated user.',
                                parameters: {
                                    type: Type.OBJECT,
                                    properties: {
                                        orderId: {
                                            type: Type.STRING,
                                            description: 'The order document ID',
                                        },
                                    },
                                    required: ['orderId'],
                                },
                            },
                        ],
                    },
                ],
            },
        });

        // return response;

        const parts = response.candidates?.[0]?.content?.parts ?? [];

        const functionCall = parts.find(
            (part) => part.functionCall,
        )?.functionCall;

        return {
            functionCall: functionCall ?? null,
            text: response.text ?? '',
        };
    }
}
