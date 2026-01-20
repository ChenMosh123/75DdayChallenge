
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeFoodImage(base64Image: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: `Analyze this food photo. Return the nutritional information in Hebrew.
          Provide the name of the food, estimated calories, protein (grams), fats (grams), and carbs (grams).
          Important: Use calorie estimates similar to the Israeli database "foodsdictionary.co.il", favoring the upper bound if there's any doubt.
          Format the response as a JSON object.`
        }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          fats: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
        },
        required: ["name", "calories", "protein", "fats", "carbs"],
      },
    },
  });

  return JSON.parse(response.text);
}

export async function searchFood(query: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `חפש נתונים תזונתיים עבור: "${query}". 
    החזר רשימה של עד 5 תוצאות רלוונטיות (מותגים ישראליים נפוצים אם אפשר). 
    חשוב מאוד: ספק ערכים עבור מזון מבושל/מוכן לאכילה ולא ערכים של מזון יבש/לפני בישול (למשל עבור אורז, פסטה, קטניות).
    ספק הערכות קלוריות מחמירות (גבול עליון) בדומה ל-foodsdictionary.co.il.
    הנתונים צריכים להיות עבור 100 גרם מוצר.
    החזר רק אובייקט JSON במבנה הבא: 
    { "results": [ { "name": "שם המוצר (מבושל/מוכן)", "calories": 100, "protein": 10, "carbs": 20, "fats": 5 } ] }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                calories: { type: Type.NUMBER },
                protein: { type: Type.NUMBER },
                carbs: { type: Type.NUMBER },
                fats: { type: Type.NUMBER }
              },
              required: ["name", "calories", "protein", "carbs", "fats"]
            }
          }
        },
        required: ["results"]
      }
    }
  });

  const parsed = JSON.parse(response.text);
  return parsed.results;
}
