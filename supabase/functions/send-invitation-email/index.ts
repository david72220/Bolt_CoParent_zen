import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface InvitationEmailRequest {
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  inviteLink: string;
  appInviteLink?: string;
  token: string;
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
    const { senderName, senderEmail, recipientEmail, inviteLink, appInviteLink, token }: InvitationEmailRequest = await req.json();

    if (!senderName || !senderEmail || !recipientEmail || !inviteLink || !token) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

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
          <title>CoParent Zen Invitation</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <tr>
                    <td style="padding: 40px 30px; text-align: center; background-color: #4A90E2; border-radius: 8px 8px 0 0;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px;">🧘‍♀️ CoParent Zen</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px;">Vous avez été invité !</h2>
                      <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                        <strong>${senderName}</strong> (${senderEmail}) vous invite à rejoindre CoParent Zen pour gérer votre coparentalité ensemble.
                      </p>
                      <div style="background-color: #f8f9fa; border-left: 4px solid #4A90E2; padding: 15px; margin: 20px 0;">
                        <p style="margin: 0; color: #333333; font-size: 14px;">
                          <strong>CoParent Zen vous aide à :</strong><br>
                          • Partager un calendrier de garde et planifier les échanges<br>
                          • Suivre et partager les dépenses équitablement<br>
                          • Communiquer sereinement avec l'aide de l'IA<br>
                          • Accéder à des ressources et outils partagés
                        </p>
                      </div>
                      <table role="presentation" style="width: 100%; margin: 30px 0;">
                        <tr>
                          <td align="center">
                            <a href="${appInviteLink || inviteLink}" style="display: inline-block; padding: 15px 30px; background-color: #4A90E2; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">Accepter l'invitation</a>
                          </td>
                        </tr>
                      </table>
                      <p style="margin: 20px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                        Ou copiez et collez ce lien dans votre navigateur :<br>
                        <span style="color: #4A90E2; word-break: break-all;">${appInviteLink || inviteLink}</span>
                      </p>
                      <p style="margin: 20px 0 0 0; color: #999999; font-size: 12px; line-height: 1.5;">
                        <strong>Ou collez ce code dans l'application :</strong><br>
                        <code style="background-color: #f8f9fa; padding: 8px 12px; border-radius: 4px; display: inline-block; margin-top: 8px; font-size: 14px; color: #333333;">${token}</code>
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 20px 30px; text-align: center; background-color: #f8f9fa; border-radius: 0 0 8px 8px;">
                      <p style="margin: 0; color: #999999; font-size: 12px;">
                        Cette invitation expirera dans 7 jours.<br>
                        Si vous n'attendiez pas cette invitation, vous pouvez ignorer cet email en toute sécurité.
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

    console.log('Sending invitation email via Resend...');
    console.log('From:', senderName, '<' + senderEmail + '>');
    console.log('To:', recipientEmail);

    const emailPayload: ResendEmailRequest = {
      from: 'CoParent Zen <contact@coparent-zen.eu>',
      to: [recipientEmail],
      subject: `${senderName} vous invite à rejoindre CoParent Zen`,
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

    console.log('Invitation email sent successfully:', resendData);

    return new Response(
      JSON.stringify({ success: true, message: "Invitation email sent" }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error('Error sending invitation email:', error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to send invitation email" }),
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