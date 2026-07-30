const crypto = require('crypto');

const cloudinaryUrl = 'cloudinary://926958938319158:fWpkymnL68NaR5zjB59VGmBMQfc@xq3jijmq';
const url = new URL(cloudinaryUrl);
const apiKey = url.username;
const apiSecret = url.password;
const cloudName = url.hostname;

console.log({ apiKey, apiSecret, cloudName });

const timestamp = Math.round(new Date().getTime() / 1000).toString();
const signatureStr = `timestamp=${timestamp}${apiSecret}`;
const signature = crypto.createHash("sha1").update(signatureStr).digest("hex");

console.log({ timestamp, signatureStr, signature });
