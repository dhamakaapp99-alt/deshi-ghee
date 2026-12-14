import { settingsCol } from '@/lib/db';
import { admin, bad, body, cleanPhone, ok, str } from '@/lib/http';

export const PUT = admin(async (req: Request) => {
  const b = await body(req);
  const threshold = Number(b.freeShippingThreshold), fee = Number(b.shippingFee);
  if (![threshold, fee].every((n) => Number.isInteger(n) && n >= 0)) return bad('Delivery के पैसे पूरे नंबर में लिखें।');
  const phone = cleanPhone(b.phone), whatsapp = cleanPhone(b.whatsapp);
  if ((str(b.phone) && !phone) || (str(b.whatsapp) && !whatsapp)) return bad('10 अंकों का मोबाइल नंबर लिखें।');
  const fssai = str(b.fssai, 20);
  if (fssai && !/^\d{14}$/.test(fssai)) return bad('FSSAI नंबर 14 अंकों का होता है।');
  const set = {
    freeShippingThreshold: threshold, shippingFee: fee, codEnabled: b.codEnabled === true, phone, whatsapp, fssai,
    email: str(b.email, 100), businessAddress: str(b.businessAddress, 300),
    policiesPublished: b.policiesPublished === true, returnPolicy: str(b.returnPolicy, 10000),
    shippingPolicy: str(b.shippingPolicy, 10000), privacyPolicy: str(b.privacyPolicy, 10000), terms: str(b.terms, 10000),
  };
  await (await settingsCol()).updateOne({ _id: 'main' }, { $set: set }, { upsert: true });
  return ok();
});
