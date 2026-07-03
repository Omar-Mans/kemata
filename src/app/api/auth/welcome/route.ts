import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    console.log('Sending welcome email to:', email);

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Kemeta <onboarding@resend.dev>',
        to: [email],
        subject: 'Welcome to Kemeta! 🌍',
        html: `
          <div style="background-color: #0F0F0F; color: #ffffff; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; text-align: center; border-radius: 20px;">
            <h1 style="color: #D4AF37; font-size: 38px; margin-bottom: 20px; letter-spacing: 3px;">Kemeta</h1>
            <hr style="border: 0; border-top: 1px solid #D4AF37; width: 60px; margin: 20px auto;">
            <h2 style="font-size: 24px;">Welcome to the Land of Wonders, ${name || 'Explorer'}!</h2>
            <p style="font-size: 16px; color: #E0E0E0; line-height: 1.6; margin: 20px 0;">
              We are thrilled to have you join our community. Your journey through the magic of Egypt starts now. 
              Whether you're exploring the Pyramids or navigating the Nile, Kemeta is here to be your ultimate guide.
            </p>
            <div style="margin: 40px 0;">
              <a href="http://localhost:3000/dashboard" style="
                background-color: #D4AF37;
                color: #000;
                padding: 15px 35px;
                text-decoration: none;
                font-weight: bold;
                border-radius: 50px;
                text-transform: uppercase;
                font-size: 14px;
              ">Go to Your Local Dashboard</a>
            </div>
            <p style="font-size: 12px; color: #666666; margin-top: 40px;">
              If you have any questions, our AI Assistant is available 24/7.
            </p>
          </div>
        `,
      }),
    });

    const data = await res.json();
    console.log('Resend Response:', data);

    if (!res.ok) {
       console.error('Resend Error:', data);
       return NextResponse.json({ error: data }, { status: res.status });
    }

    return NextResponse.json({ message: 'Welcome email sent', data });
  } catch (err: any) {
    console.error('Welcome API Internal Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
