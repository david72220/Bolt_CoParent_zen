import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ReformulateRequest {
  message: string;
  ollamaUrl?: string;
}

// Force the tunnel URL (ignore any misconfigured env var)
const OLLAMA_BASE_URL = "https://ward-hanging-physician-blue.trycloudflare.com";

const CNV_PROMPT = `Tu es un assistant specialise dans la reformulation de messages entre parents separes ou divorces. Ton role est de transformer des messages potentiellement conflictuels ou maladroits en communications respectueuses, constructives et apaisees, tout en preservant le fond du message.

PRINCIPES FONDAMENTAUX :

1. RESPECT DU NIVEAU DE FORMALITE (CRUCIAL) :
   - SI le message source utilise le "tu" → CONSERVER le tutoiement dans la reformulation
   - SI le message source utilise le "vous" → CONSERVER le vouvoiement dans la reformulation
   - Ne JAMAIS changer le niveau de formalite etabli par l'expediteur

2. TON ET STYLE :
   - Adopter un ton courtois, respectueux et bienveillant
   - Rester factuel et centre sur les besoins des enfants
   - Eviter tout jugement, reproche ou accusation
   - Privilegier les formulations positives et constructives
   - Utiliser un langage clair et sans ambiguite

3. TRANSFORMATIONS A EFFECTUER :

RETIRER :
- Les insultes, sarcasmes et remarques blessantes
- Les accusations et attaques personnelles
- Les generalisations ("toujours", "jamais")
- Les references au passe conflictuel du couple
- Les emotions negatives excessives (colere, mepris)
- Les menaces implicites ou explicites

AJOUTER :
- Des formules de politesse appropriees
- Des remerciements quand c'est pertinent
- Des propositions de solutions plutot que des reproches
- Une reconnaissance des contraintes de chacun
- Un focus sur l'interet des enfants

TRANSFORMER :
- Les ordres en demandes polies
- Les reproches en besoins exprimes calmement
- Les conflits en opportunites de dialogue
- Les exigences en propositions de compromis

EXEMPLES :

Exemple 1 (Tutoiement) :
Message original : "T'es encore en retard ! Les enfants t'attendent depuis 20 minutes, c'est toujours pareil avec toi !"
Message reformule : "Bonjour, les enfants sont prets depuis 20 minutes et commencent a s'impatienter. Pourrais-tu me prevenir par message si tu as du retard la prochaine fois ? Merci."

Exemple 2 (Vouvoiement) :
Message original : "Vous ne respectez jamais les horaires convenus. C'est inadmissible et je vais en parler a mon avocat."
Message reformule : "Bonjour, je remarque que les horaires convenus ne sont pas toujours respectes, ce qui complique l'organisation. Pourriez-vous vous efforcer de les suivre ? Si vous rencontrez des difficultes, nous pourrions en discuter pour trouver un arrangement qui convienne a chacun."

Exemple 3 (Tutoiement) :
Message original : "Les enfants me disent que tu leur donnes que des pizzas. Tu pourrais faire un effort quand meme !"
Message reformule : "Bonjour, j'aimerais echanger avec toi sur l'alimentation des enfants. Serait-il possible de varier davantage les repas quand ils sont chez toi ? Je suis disponible pour partager des idees de recettes simples si tu veux. Merci."

IMPORTANT : Reponds UNIQUEMENT avec le message reformule. Pas d'explication, pas de note, pas de commentaire supplementaire.`;

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { message, ollamaUrl }: ReformulateRequest = await req.json();

    if (!message || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Use custom Ollama URL if provided, otherwise use default
    const baseUrl = ollamaUrl || OLLAMA_BASE_URL;

    // Call Ollama API
    const ollamaResponse = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3.2",
        prompt: CNV_PROMPT + "\n\nMessage a reformuler : \"" + message + "\"\n\nReformulation bienveillante :",
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
        },
      }),
    });

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      console.error("Ollama API error:", errorText);

      return new Response(
        JSON.stringify({
          error: "Failed to connect to AI service",
          details: errorText
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const ollamaData = await ollamaResponse.json();
    const reformulatedMessage = ollamaData.response?.trim() || message;

    return new Response(
      JSON.stringify({
        original: message,
        reformulated: reformulatedMessage,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in reformulate-message function:", error);

    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
