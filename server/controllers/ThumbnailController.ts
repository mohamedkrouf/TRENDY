import { Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";
import { GenerateContentConfig, HarmBlockThreshold, HarmCategory } from "@google/genai";
import ai from "../configs/ai.js";
import path from "path";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";



const stylePrompts = {
    'Bold & Graphic': 'eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style',
    'Tech/Futuristic': 'futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere',
    'Minimalist': 'minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point',
    'Photorealistic': 'photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field',
    'Illustrated': 'illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style',
}

const colorSchemeDescriptions = {
    vibrant: 'vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette',
    sunset: 'warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow',
    forest: 'natural green tones, earthy colors, calm and organic palette, fresh atmosphere',
    neon: 'neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow',
    purple: 'purple-dominant color palette, magenta and violet tones, modern and stylish mood',
    monochrome: 'black and white color scheme, high contrast, dramatic lighting, timeless aesthetic',
    ocean: 'cool blue and teal tones, aquatic color palette, fresh and clean atmosphere',
    pastel: 'soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic',
}
/* the above 2 const are taken from assets 'promptsforbackend' */
export const generateThumbnail = async (req: Request, res: Response) => {
    try {
        /* get user id from session */
        const {userId} = req.session;
        /* get the user uploaded photo if available */
        const { user_photo, user_photo_mime } = req.body;
        /* fetch data from req body to generate thumbnail using ai */
        
        const {
            title,
            prompt: user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay
        } = req.body; 
        /* save the thumbnail data in db */
        const thumbnail = await Thumbnail.create({
            userId,
            title,
            prompt_user : user_prompt,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true,
        });
        /* generate the thumb using ai by adding the above data into the prompt */
        /* using gemini 3 pro model !!! for now */
        const model = "gemini-2.5-flash-image";

        const generationConfig: GenerateContentConfig = {
            maxOutputTokens: 32768,
            temperature: 1,
            topP: 0.95,
            responseModalities: /* ["IMAGE"], */user_photo ? ["IMAGE", "TEXT"] : ["IMAGE"],
            imageConfig: {
                aspectRatio: aspect_ratio || '16:9',
                imageSize: '1K'
            },
            safetySettings: [
                { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.OFF },
                { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.OFF },
                { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.OFF },
                { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.OFF },
            ]

        }
        let prompt = `Create a ${stylePrompts[style as keyof typeof stylePrompts]} for: "${title}"`;
        if(color_scheme) {
            prompt += ` Use a ${colorSchemeDescriptions[color_scheme as keyof typeof colorSchemeDescriptions]} color scheme.`;
        }
        if(user_prompt) {
            prompt += ` Here are some additional details to consider: ${user_prompt}`;
        }
        prompt += ` The thumbnail should be ${aspect_ratio}, visually stunning, and designed to maximize click-through rate.
        Make it bold, professional, and impossible to ignore. ` 
        
        /* some logic for the image upload */
        const contentParts: any[] = [];

        // if user uploaded a photo include it first
        if (user_photo) {
            contentParts.push({
                inlineData: {
                    mimeType: user_photo_mime || 'image/jpeg',
                    data: user_photo, // already base64
                }
            });
            // update prompt to reference the photo
            prompt += ` also Incorporate the person from the provided photo naturally into the thumbnail composition.`;
        }

        // always include the text prompt
        contentParts.push({ text: prompt });

        /* generate the image using the ai model */
        const response: any = await ai.models.generateContent({
            model,
            /* contents: [prompt], */
            contents: [{ role: 'user', /* parts: [{ text: prompt }] */parts: contentParts  }],
            config: generationConfig
        });
        /* check if the response is valid */
        if(!response?.candidates?.[0]?.content?.parts) {
            throw new Error("Unexpected response");
        }
        const parts = response.candidates[0].content.parts;/* cause it will generate the image part by part */
        let finalBuffer: Buffer | null = null;
        for (const part of parts) {
            if (part.inlineData) {
                finalBuffer = Buffer.from(part.inlineData.data, 'base64');
            }
        }
        /* we will create filename and filepath */
        const filename = `final-output-${Date.now()}.png`;
        const filePath = path.join('images', filename);
        
        /* then we upload the image on cloud storage (cloudinary) */
        
        /* create the image directory if it doesn't exist */
        fs.mkdirSync('images', { recursive: true });
        
        /* write the final image to the file save it locally in my disk */
        fs.writeFileSync(filePath, finalBuffer!);
        
        /* upload to cloudinary */
        const uploadResult = await cloudinary.uploader.upload(filePath, {resource_type: 'image'})
        
        thumbnail.image_url = uploadResult.url; /* get the url from cloudinary and save it in db */
        thumbnail.isGenerating = false; /* look for cloud */
        await thumbnail.save();
    
        /* after saving in the db now we send the response */
        res.json({message: "Thumbnail generated successfully", thumbnail});
        /* remove image file from disk */
        fs.unlinkSync(filePath);
    
    
    } catch (error: any) {
        console.error("Error generating thumbnail:", error);
        res.status(500).json({ message: error.message });
    }
}

/* function for deleting the thumbnail */
export const deleteThumbnail = async (req: Request, res: Response) =>{
    try {
        const {id} = req.params;
        /* then get the user id from session */
        const {userId} = req.session;
        /* FIND & DELETE this thumb from db */
        await Thumbnail.findOneAndDelete({_id: id, userId});   
        /* in_t findbyidanddelete used */
        res.json({message: "Thumbnail deleted successfully"});     
    } catch (error: any) {
        console.error("Error deleting thumbnail:", error);
        res.status(500).json({ message: error.message });
    }
}   