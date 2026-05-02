import { GoogleGenAI } from "@google/genai";
import { Telegraf } from 'telegraf';
import { message } from 'telegraf/filters';

const ai = new GoogleGenAI({});
const bot = new Telegraf('');

/**
 * Lógica de la IA
 */

// Función mejorada: Retorna la respuesta en lugar de usar variables globales
async function getAIResponse(promptText: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash", // Asegúrate de usar un modelo válido
    contents: promptText,
    config: {
      systemInstruction: "asistente de respuestas,  respondes con mensajes de espera y daras respuestas a preguntas. Tus respuestas NUNCA superan los 300 caracteres.",
    },
  });
  return response.text || "Error en mis circuitos...";
}

/**
 * Manejador Business (Con la lógica de IA integrada)
 */
bot.on('business_message', async (ctx) => {
    // Usamos la ruta que descubrimos en los logs
    const msg = ctx.update.business_message;

    if (!msg) return;

    // Extraer texto o caption
    const prompt = msg.text || msg.caption;
    if (!prompt) return;

    console.log(`Procesando mensaje de IA: "${prompt}"`);

    // Llamada a la IA
    const responseText = await getAIResponse(prompt);

    // Responder al cliente usando el ID de conexión de negocio
    try {
        await ctx.telegram.sendMessage(msg.chat.id, responseText, {
            business_connection_id: msg.business_connection_id
        });
        console.log("Respuesta enviada exitosamente.");
    } catch (e) {
        console.error("Error al enviar respuesta a Telegram:", e);
    }
});

// Lanzar bot
bot.launch().then(() => console.log("Bot Business + IA encendido..."));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));


