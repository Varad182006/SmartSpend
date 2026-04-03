require("dotenv").config();

async function testMSG91_AppCode() {
  console.log("Testing MSG91 exactly as in app...");
  const authkey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;
  
  const response = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authkey: authkey,
      },
      body: JSON.stringify({
        template_id: templateId,
        mobile: `918767508150`,
        otp: "348911",
      }),
    });
  const text = await response.text();
  console.log("MSG91 APP CODE Response:", response.status, response.ok, text);
}

testMSG91_AppCode();
