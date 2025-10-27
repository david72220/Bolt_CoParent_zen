import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface MessageNotificationRequest {
  messageId: string;
  partnershipId: string;
  senderId: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { messageId, partnershipId, senderId }: MessageNotificationRequest = await req.json();

    if (!messageId || !partnershipId || !senderId) {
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

    const { data: partnership, error: partnershipError } = await supabase
      .from('partnerships')
      .select('parent1_id, parent2_id')
      .eq('id', partnershipId)
      .single();

    if (partnershipError || !partnership) {
      throw new Error('Partnership not found');
    }

    const recipientId = partnership.parent1_id === senderId ? partnership.parent2_id : partnership.parent1_id;

    const { data: sender, error: senderError } = await supabase
      .from('profiles')
      .select('name, email')
      .eq('id', senderId)
      .single();

    if (senderError || !sender) {
      throw new Error('Sender not found');
    }

    const { data: recipient, error: recipientError } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', recipientId)
      .single();

    if (recipientError || !recipient) {
      throw new Error('Recipient not found');
    }

    const { data: message, error: messageError } = await supabase
      .from('messages')
      .select('reformulated_text, original_text')
      .eq('id', messageId)
      .single();

    if (messageError || !message) {
      throw new Error('Message not found');
    }

    const messageText = message.reformulated_text || message.original_text;
    const previewText = messageText.length > 100 ? messageText.substring(0, 100) + '...' : messageText;

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Message from ${sender.name}</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <tr>
                    <td style="padding: 40px 30px; text-align: center; background-color: #4A90E2; border-radius: 8px 8px 0 0;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px;">💬 CoParent Zen</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px;">New Message</h2>
                      <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                        <strong>${sender.name}</strong> sent you a message:
                      </p>
                      <div style="background-color: #f8f9fa; border-left: 4px solid #4A90E2; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <p style="margin: 0; color: #333333; font-size: 16px; line-height: 1.6;">
                          ${previewText}
                        </p>
                      </div>
                      <table role="presentation" style="width: 100%; margin: 30px 0;">
                        <tr>
                          <td align="center">
                            <a href="coparentzen://messages" style="display: inline-block; padding: 15px 30px; background-color: #4A90E2; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">View in App</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 20px 30px; text-align: center; background-color: #f8f9fa; border-radius: 0 0 8px 8px;">
                      <p style="margin: 0; color: #999999; font-size: 12px;">
                        This is an automated notification from CoParent Zen.<br>
                        You received this email because you have a partnership in the app.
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

    const emailPayload = {
      from: 'CoParent Zen <contact@coparent-zen.eu>',
      to: [recipient.email],
      subject: `💬 New message from ${sender.name}`,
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
      throw new Error(resendData.message || 'Failed to send email via Resend');
    }

    console.log('Message notification sent successfully to:', recipient.email, resendData);

    return new Response(
      JSON.stringify({ success: true, message: "Notification sent" }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error('Error sending message notification:', error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to send notification" }),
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