// Cloudflare Pages Function
// این فایل روی سرور Cloudflare اجرا می‌شه، نه توی مرورگر کاربر.
// به همین دلیل API Key دیپ‌سیک اینجا امن می‌مونه و لو نمی‌ره.
//
// آدرس این تابع بعد از دیپلوی: https://<your-site>.pages.dev/api/analyze

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "بدنه درخواست نامعتبر است" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { profile, domainScores, totalScore, maturityLabel, qualitative } = body || {};

  if (!qualitative) {
    return new Response(JSON.stringify({ error: "پاسخ‌های تشریحی ارسال نشده است" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "DEEPSEEK_API_KEY تنظیم نشده است" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const prompt = `
تو یک مشاور ارشد آموزشی و متخصص استراتژی AI در مدارس هستی.
بر اساس اطلاعات زیر، یک تحلیل کوتاه، حرفه‌ای و کاربردی به زبان فارسی بنویس (حداکثر ۲۵۰ کلمه).
لحن باید مثل یک مشاور مدیریتی باشد، نه یک چت‌بات.

اطلاعات مدرسه:
- نام مدرسه: ${profile?.schoolName || "نامشخص"}
- امتیاز کل آمادگی AI: ${totalScore} از ۶۰
- سطح بلوغ: ${maturityLabel}
- امتیاز حوزه‌ها: ${JSON.stringify(domainScores)}

پاسخ‌های تشریحی مدیر مدرسه:
۱. بزرگ‌ترین نگرانی درباره ورود AI به مدرسه:
"${qualitative.ql1 || "پاسخی ثبت نشده"}"

۲. تصویر موفقیت در ۹ ماه آینده:
"${qualitative.ql2 || "پاسخی ثبت نشده"}"

۳. ریسک عقب‌ماندن در صورت عدم اقدام:
"${qualitative.ql3 || "پاسخی ثبت نشده"}"

خروجی باید شامل این بخش‌ها باشد (بدون استفاده از Markdown headers، فقط پاراگراف‌های روان):
۱. یک جمع‌بندی از نگرانی‌ها و اهداف مدیر مدرسه
۲. ارتباط این پاسخ‌ها با امتیازهای عددی (آیا هم‌راستا هستند یا شکاف دارند؟)
۳. یک توصیه عملی مشخص برای ۳۰ روز آینده
`.trim();

  try {
    const deepseekRes = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
        max_tokens: 700,
      }),
    });

    if (!deepseekRes.ok) {
      const errText = await deepseekRes.text();
      return new Response(
        JSON.stringify({ error: "خطا در ارتباط با DeepSeek", details: errText }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    const data = await deepseekRes.json();
    const analysis = data?.choices?.[0]?.message?.content?.trim() || "";

    return new Response(JSON.stringify({ analysis }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "خطای غیرمنتظره", details: String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
