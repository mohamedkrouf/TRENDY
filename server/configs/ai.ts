import { GoogleGenAI } from "@google/genai";

// No googleAuthOptions needed - SDK reads GOOGLE_APPLICATION_CREDENTIALS automatically
const ai = new GoogleGenAI({ 
    vertexai: true,
    project: "project-4643f65a-b01c-4030-9ce",
    location: "europe-west1",
});

export default ai;