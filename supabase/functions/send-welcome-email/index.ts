import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface WelcomeEmailRequest {
  email: string;
  displayName: string;
}

interface ResendEmailRequest {
  from: string;
  to: string[];
  subject: string;
  html: string;
}

interface ResendErrorResponse {
  statusCode: number;
  message: string;
  name: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email, displayName }: WelcomeEmailRequest = await req.json();

    if (!email || !displayName) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: email and displayName" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    if (!resendApiKey) {
      console.error('RESEND_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: "Email service not configured" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Bienvenue sur CoParent Zen</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <tr>
                    <td style="padding: 40px 30px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 32px;">🧘‍♀️ CoParent Zen</h1>
                      <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px; opacity: 0.9;">Gérez votre coparentalité sereinement</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px;">Bienvenue ${displayName} ! 🎉</h2>
                      <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Félicitations pour avoir franchi cette première étape vers une coparentalité plus sereine et organisée !
                      </p>
                      <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Avec CoParent Zen, vous pouvez désormais :
                      </p>
                      
                      <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                        <div style="margin-bottom: 15px;">
                          <span style="font-size: 24px; margin-right: 10px;">💬</span>
                          <strong style="color: #333333; font-size: 16px;">Communiquer sereinement</strong>
                          <p style="margin: 5px 0 0 34px; color: #666666; font-size: 14px;">Notre IA vous aide à reformuler vos messages pour une communication constructive</p>
                        </div>
                        
                        <div style="margin-bottom: 15px;">
                          <span style="font-size: 24px; margin-right: 10px;">📅</span>
                          <strong style="color: #333333; font-size: 16px;">Partager un calendrier</strong>
                          <p style="margin: 5px 0 0 34px; color: #666666; font-size: 14px;">Planifiez et organisez les gardes, les événements et les échanges</p>
                        </div>
                        
                        <div style="margin-bottom: 15px;">
                          <span style="font-size: 24px; margin-right: 10px;">💰</span>
                          <strong style="color: #333333; font-size: 16px;">Gérer les dépenses</strong>
                          <p style="margin: 5px 0 0 34px; color: #666666; font-size: 14px;">Suivez et partagez les dépenses liées à vos enfants de manière transparente</p>
                        </div>
                        
                        <div>
                          <span style="font-size: 24px; margin-right: 10px;">📚</span>
                          <strong style="color: #333333; font-size: 16px;">Accéder à des ressources</strong>
                          <p style="margin: 5px 0 0 34px; color: #666666; font-size: 14px;">Guides, conseils et outils pour une coparentalité épanouie</p>
                        </div>
                      </div>

                      <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                        <p style="margin: 0; color: #856404; font-size: 14px; line-height: 1.6;">
                          <strong>⚠️ Prochaine étape importante :</strong><br>
                          Pour profiter pleinement de CoParent Zen, invitez votre co-parent ! Ensemble, vous pourrez coordonner votre organisation et communiquer plus facilement.
                        </p>
                      </div>

                      <table role="presentation" style="width: 100%; margin: 30px 0;">
                        <tr>
                          <td align="center">
                            <a href="https://coparentzen.com" style="display: inline-block; padding: 15px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">Accéder à l'application</a>
                          </td>
                        </tr>
                      </table>

                      <p style="margin: 30px 0 0 0; color: #666666; font-size: 14px; line-height: 1.6;">
                        Vous avez des questions ? Notre équipe est là pour vous aider :
                      </p>
                      <p style="margin: 10px 0 0 0; color: #4A90E2; font-size: 14px;">
                        📧 support@coparentzen.com
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 30px; text-align: center; background-color: #f8f9fa; border-radius: 0 0 8px 8px;">
                      <p style="margin: 0 0 10px 0; color: #333333; font-size: 14px; font-weight: bold;">
                        Ensemble, construisons une coparentalité sereine 🌱
                      </p>
                      <p style="margin: 0; color: #999999; font-size: 12px;">
                        © 2024 CoParent Zen - Tous droits réservés
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    console.log('Sending welcome email via Resend...');
    console.log('To:', email);

    const emailPayload: ResendEmailRequest = {
      from: 'CoParent Zen <contact@coparent-zen.eu>',
      to: [email],
      subject: `Bienvenue sur CoParent Zen, ${displayName} ! 🎉`,
      html: emailHtml,
    };

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
    });

    const resendData = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error('Resend API error:', resendData);
      const errorData = resendData as ResendErrorResponse;
      throw new Error(errorData.message || 'Failed to send email via Resend');
    }

    console.log('Welcome email sent successfully:', resendData);

    return new Response(
      JSON.stringify({ success: true, message: "Welcome email sent", emailId: resendData.id }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to send welcome email" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});