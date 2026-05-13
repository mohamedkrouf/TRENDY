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
        const { user_photo, user_photo_mime, creator_style } = req.body;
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
        
        if (creator_style) {
            prompt += ` Additionally, follow this creator's visual style guide precisely: ${creator_style}`;
        }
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

/* claude generated code for recreating a thumbnail */
/* utility: fetch external image URL and convert to base64 */
const urlToBase64 = async (imageUrl: string): Promise<{ data: string; mimeType: string }> => {
    const validUrl = new URL(imageUrl); // throws if invalid — basic SSRF protection
    const allowedProtocols = ['https:', 'http:'];
    if (!allowedProtocols.includes(validUrl.protocol)) {
        throw new Error('Invalid URL protocol');
    }
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error('Failed to fetch image from URL');
    const mimeType = response.headers.get('content-type') || 'image/jpeg';
    const buffer = await response.arrayBuffer();
    return { data: Buffer.from(buffer).toString('base64'), mimeType };
};

/* recreate thumbnail controller */
export const recreateThumbnail = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        const {
            edit_instruction,
            aspect_ratio = '16:9',
            style = 'Bold & Graphic',
            color_scheme,
            image_base64,
            image_mime,
            image_url,
        } = req.body;

        if (!edit_instruction?.trim()) {
            return res.status(400).json({ message: 'Please describe what you want to change.' });
        }

        /* resolve image data from either upload or URL */
        let imageData: string;
        let imageMime: string;

        if (image_url) {
            const result = await urlToBase64(image_url);
            imageData = result.data;
            imageMime = result.mimeType;
        } else if (image_base64) {
            imageData = image_base64;
            imageMime = image_mime || 'image/jpeg';
        } else {
            return res.status(400).json({ message: 'Please provide an image.' });
        }

        /* persist initial record */
        const thumbnail = await Thumbnail.create({
            userId,
            title: edit_instruction.slice(0, 60), // use instruction as title
            style,           // ← dynamic now
            color_scheme,    // ← dynamic now
            aspect_ratio,
            user_prompt: edit_instruction,
            prompt_user :edit_instruction,
            isGenerating: true,

        });

        const generationConfig: GenerateContentConfig = {
            maxOutputTokens: 32768,
            temperature: 1,
            topP: 0.95,
            responseModalities: ["IMAGE", "TEXT"],
            imageConfig: { aspectRatio: aspect_ratio },
            safetySettings: [
                { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.OFF },
                { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.OFF },
                { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.OFF },
                { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.OFF },
            ]
        };
        /* constructing the prompt */
        // update the prompt text passed to Gemini
        let recreatePrompt = `Edit this thumbnail : ${edit_instruction} following this style: ${stylePrompts[style as keyof typeof stylePrompts]}` ;
        if (color_scheme) {
            recreatePrompt += ` Use a ${colorSchemeDescriptions[color_scheme as keyof typeof colorSchemeDescriptions]} color scheme.`;
        }
        
        recreatePrompt += ` The thumbnail should be ${aspect_ratio}, visually stunning, and designed to maximize click-through rate.
        Make it bold, professional, and impossible to ignore. ` 
        recreatePrompt += ` Keep the overall composition but apply the requested changes. Make it visually stunning and YouTube-optimized.`;


        const response: any = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: [{
                role: 'user',
                parts: [
                    { inlineData: { mimeType: imageMime, data: imageData } },
                    { text: recreatePrompt }
                ]
            }],
            config: generationConfig,
        });

        if (!response?.candidates?.[0]?.content?.parts) {
            throw new Error('Unexpected response from AI model');
        }

        const parts = response.candidates[0].content.parts;
        let finalBuffer: Buffer | null = null;
        for (const part of parts) {
            if (part.inlineData) {
                finalBuffer = Buffer.from(part.inlineData.data, 'base64');
            }
        }

        if (!finalBuffer) throw new Error('No image returned from AI model');

        const filename = `recreated-${Date.now()}.png`;
        const filePath = path.join('images', filename);
        fs.mkdirSync('images', { recursive: true });
        fs.writeFileSync(filePath, finalBuffer);

        const uploadResult = await cloudinary.uploader.upload(filePath, { resource_type: 'image' });
        fs.unlinkSync(filePath);

        thumbnail.image_url = uploadResult.url;
        thumbnail.isGenerating = false;
        await thumbnail.save();

        res.json({ message: 'Thumbnail recreated successfully', thumbnail });

    } catch (error: any) {
        console.error('Error recreating thumbnail:', error);
        res.status(500).json({ message: error.message });
    }
};