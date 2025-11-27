import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  email: string;
  farmerName: string;
  claimId: string;
  cropType: string;
  status: string;
  statusMessage: string;
  estimatedLoss: number;
}

const getEmailContent = (data: NotificationRequest) => {
  const statusEmoji = {
    pending: "⏳",
    under_review: "🔍",
    documents_required: "📄",
    approved: "✅",
    rejected: "❌"
  }[data.status] || "📋";

  const statusColor = {
    pending: "#FFA500",
    under_review: "#2196F3",
    documents_required: "#FF9800",
    approved: "#4CAF50",
    rejected: "#F44336"
  }[data.status] || "#666";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .status-badge { display: inline-block; padding: 10px 20px; background: ${statusColor}; color: white; border-radius: 20px; font-weight: bold; margin: 20px 0; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .info-row:last-child { border-bottom: none; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
          .cta-button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${statusEmoji} Claim Status Update</h1>
            <p>AgriInsure - Protecting Your Harvest</p>
          </div>
          <div class="content">
            <h2>Namaste ${data.farmerName},</h2>
            <p>We have an update regarding your insurance claim.</p>
            
            <div class="status-badge">
              Status: ${data.status.replace('_', ' ').toUpperCase()}
            </div>
            
            <div class="info-box">
              <div class="info-row">
                <span class="label">Claim ID:</span>
                <span class="value">#${data.claimId.slice(0, 8).toUpperCase()}</span>
              </div>
              <div class="info-row">
                <span class="label">Crop Type:</span>
                <span class="value">${data.cropType}</span>
              </div>
              <div class="info-row">
                <span class="label">Estimated Loss:</span>
                <span class="value">₹${data.estimatedLoss.toLocaleString('en-IN')}</span>
              </div>
            </div>
            
            <div class="info-box">
              <h3>📢 Update Details</h3>
              <p>${data.statusMessage}</p>
            </div>
            
            <div style="text-align: center;">
              <a href="${Deno.env.get("SUPABASE_URL") || "https://your-app-url.com"}/claims" class="cta-button">
                View Claim Details
              </a>
            </div>
            
            <p style="margin-top: 30px; padding: 15px; background: #e3f2fd; border-left: 4px solid #2196F3; border-radius: 4px;">
              <strong>💡 Tip:</strong> Log in to your dashboard to view complete claim tracking and timeline.
            </p>
          </div>
          <div class="footer">
            <p>This is an automated notification from AgriInsure</p>
            <p>© 2025 AgriInsure. All rights reserved.</p>
            <p>If you have questions, please contact support@agriinsure.com</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: NotificationRequest = await req.json();
    
    console.log("Sending notification email to:", data.email);

    const emailResponse = await resend.emails.send({
      from: "AgriInsure <onboarding@resend.dev>",
      to: [data.email],
      subject: `Claim Update: ${data.status.replace('_', ' ').toUpperCase()} - ${data.cropType}`,
      html: getEmailContent(data),
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-claim-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
