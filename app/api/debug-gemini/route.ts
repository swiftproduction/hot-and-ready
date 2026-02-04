import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function GET(request: NextRequest) {
  const results: any = {
    timestamp: new Date().toISOString(),
    apiKeyPresent: !!process.env.GOOGLE_GEMINI_API_KEY,
    apiKeyLength: process.env.GOOGLE_GEMINI_API_KEY?.length || 0,
    apiKeyPrefix: process.env.GOOGLE_GEMINI_API_KEY?.substring(0, 10) + '...',
    modelTests: [],
  };

  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    results.error = 'GOOGLE_GEMINI_API_KEY not configured in .env.local';
    return NextResponse.json(results);
  }

  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

  // Test different model names
  const modelsToTest = [
    'gemini-1.5-flash-latest',
    'gemini-1.5-flash',
    'gemini-1.5-pro-latest',
    'gemini-1.5-pro',
    'gemini-pro',
    'gemini-pro-vision',
  ];

  for (const modelName of modelsToTest) {
    const testResult: any = { model: modelName, status: 'unknown' };
    
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      
      // Try a simple text generation to test if model works
      const result = await model.generateContent('Say "hello" in one word');
      const response = await result.response;
      const text = response.text();
      
      testResult.status = 'success';
      testResult.response = text.substring(0, 50);
    } catch (error: any) {
      testResult.status = 'error';
      testResult.error = error?.message || 'Unknown error';
      testResult.errorStatus = error?.status;
    }
    
    results.modelTests.push(testResult);
  }

  // Find working models
  results.workingModels = results.modelTests
    .filter((t: any) => t.status === 'success')
    .map((t: any) => t.model);

  results.recommendation = results.workingModels.length > 0
    ? `Use model: ${results.workingModels[0]}`
    : 'No working models found. Check your API key permissions at https://makersuite.google.com/';

  return NextResponse.json(results, { 
    headers: { 'Content-Type': 'application/json' }
  });
}
