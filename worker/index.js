export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "Titus 3D Prints" });
    }
    if (url.pathname !== "/api/order" || request.method !== "POST") {
      return new Response("Not found", { status: 404 });
    }
    if (!env.RESEND_API_KEY || !env.MAIL_FROM) {
      return Response.json({ error: "The order form is not configured yet. Please try again later." }, { status: 503 });
    }
    try {
      const form = await request.formData();
      const name = clean(form.get("name"), 100);
      const email = clean(form.get("email"), 200);
      const item = clean(form.get("item"), 100);
      const quantity = Number(form.get("quantity"));
      const details = clean(form.get("details"), 3000);
      const color = clean(form.get("color"), 80);
      const secondColor = clean(form.get("secondColor"), 80);
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !item || !details ||
          !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        return Response.json({ error: "Please complete all required fields correctly." }, { status: 400 });
      }
      const file = form.get("reference");
      const content = [
        "New Titus 3D Prints custom order request",
        `Name: ${name}`, `Email: ${email}`, `Item: ${item}`,
        `Quantity: ${quantity}`, `Main color: ${color || "Not specified"}`,
        `Second color: ${secondColor || "Not specified"}`,
        "", "Design details:", details,
        "", "This is a quote request. No payment has been taken."
      ].join("\n");
      const payload = {
        from: env.MAIL_FROM,
        to: ["titusf2014@gmail.com"],
        reply_to: email,
        subject: `Custom print request: ${item} (${name})`,
        text: content
      };
      if (file && typeof file === "object" && file.size > 0) {
        if (file.size > 5 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
          return Response.json({ error: "Reference image must be PNG, JPG, or WEBP and under 5 MB." }, { status: 400 });
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        payload.attachments = [{ filename: safeFilename(file.name), content: btoa(binary) }];
      }
      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (!sent.ok) {
        console.error("Email provider error", sent.status, await sent.text());
        return Response.json({ error: "We couldn't deliver your request right now. Please try again later." }, { status: 502 });
      }
      return Response.json({ ok: true });
    } catch (error) {
      console.error("Order request failed", error);
      return Response.json({ error: "Something went wrong while sending your request." }, { status: 500 });
    }
  }
};

function clean(value, max) {
  return String(value || "").trim().replace(/[<>]/g, "").slice(0, max);
}
function safeFilename(name) {
  return String(name || "reference-image").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
}
